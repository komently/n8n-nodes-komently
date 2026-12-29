import type {
	IDataObject,
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { fieldProperties, operationProperties, resourceProperty } from './descriptions';
import { komentlyRequest, komentlyRequestAll, splitList } from './GenericFunctions';

type Rows = { [key: string]: IDataObject[] | undefined };

/** Turns the node's automation fields into the body the Komently API expects. */
function automationBody(fields: IDataObject, dmMessage: string): IDataObject {
	const body: IDataObject = {};
	for (const key of [
		'name',
		'scope',
		'language',
		'active',
		'case_sensitive',
		'require_follow',
		'collect_email',
		'reply_delay_seconds',
	]) {
		if (fields[key] !== undefined && fields[key] !== '') body[key] = fields[key];
	}
	if (fields.keywords !== undefined && fields.keywords !== '') body.keywords = splitList(fields.keywords);
	if (fields.post_ids !== undefined && fields.post_ids !== '') body.post_ids = splitList(fields.post_ids);

	const versions = ((fields.dmVersions as Rows | undefined)?.version ?? [])
		.map((v) => String(v.message ?? ''))
		.filter((v) => v !== '');
	const messages = [dmMessage, ...versions].filter((v) => v !== '');
	if (messages.length) body.dm_messages = messages;

	const replies = ((fields.commentReplies as Rows | undefined)?.reply ?? [])
		.map((v) => String(v.text ?? ''))
		.filter((v) => v !== '');
	if (replies.length) body.comment_replies = replies;

	const buttons = ((fields.buttons as Rows | undefined)?.button ?? []).filter((b) => b.label && b.url);
	if (buttons.length) body.buttons = buttons.map((b) => ({ label: b.label, url: b.url }));
	return body;
}

export class Komently implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Komently',
		name: 'komently',
		icon: { light: 'file:komently.svg', dark: 'file:komently.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Manage Instagram and Facebook comment-to-DM automations, leads, contacts and tracked links in Komently',
		defaults: { name: 'Komently' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'komentlyApi', required: true }],
		properties: [resourceProperty, ...operationProperties, ...fieldProperties],
	};

	methods = {
		loadOptions: {
			async getAccounts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const answer = await komentlyRequest.call(this, 'GET', '/accounts');
				return ((answer.data as IDataObject[]) ?? []).map((a) => ({
					name: `${a.username ?? a.name ?? a.id} (${a.platform ?? 'account'})`,
					value: a.id as string,
				}));
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const str = (name: string) => this.getNodeParameter(name, i, '') as string;
				const obj = (name: string) => this.getNodeParameter(name, i, {}) as IDataObject;
				const one = async (
					method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
					path: string,
					body: IDataObject = {},
				) => {
					const answer = await komentlyRequest.call(this, method, path, body);
					return (answer.data as IDataObject | undefined) ?? answer;
				};
				const many = async (path: string, qs: IDataObject = {}) => {
					const all = this.getNodeParameter('returnAll', i, false) as boolean;
					const limit = all ? undefined : (this.getNodeParameter('limit', i, 50) as number);
					return await komentlyRequestAll.call(this, path, qs, limit);
				};
				const filters = () => {
					const f = { ...obj('filters') };
					if (f.since) f.since = new Date(f.since as string).toISOString();
					return f;
				};

				let result: IDataObject | IDataObject[] = {};

				if (resource === 'usage') {
					result = await one('GET', '/me');
				} else if (resource === 'account') {
					const id = encodeURIComponent(str('accountId'));
					if (operation === 'getAll') {
						const answer = await komentlyRequest.call(this, 'GET', '/accounts', {}, filters());
						result = (answer.data as IDataObject[]) ?? [];
					} else if (operation === 'get') result = await one('GET', `/accounts/${id}`);
					else if (operation === 'getPosts') result = await many(`/accounts/${id}/posts`);
					else if (operation === 'syncPosts') result = await one('POST', `/accounts/${id}/posts/sync`);
				} else if (resource === 'automation') {
					const id = encodeURIComponent(str('automationId'));
					if (operation === 'getAll') result = await many('/automations', filters());
					else if (operation === 'get') result = await one('GET', `/automations/${id}`);
					else if (operation === 'getStats') result = await one('GET', `/automations/${id}/stats`);
					else if (operation === 'enable') result = await one('POST', `/automations/${id}/enable`);
					else if (operation === 'disable') result = await one('POST', `/automations/${id}/disable`);
					else if (operation === 'delete') {
						await komentlyRequest.call(this, 'DELETE', `/automations/${id}`);
						result = { deleted: true, id: str('automationId') };
					} else if (operation === 'copy') {
						result = await one('POST', `/automations/${id}/copy`, {
							account_ids: splitList(str('accountIds')),
							scope: str('copyScope') || 'all_posts',
						});
					} else if (operation === 'create') {
						result = await one('POST', '/automations', {
							account_id: str('accountId'),
							type: str('type') || 'comment_to_dm',
							...automationBody({ ...obj('additionalFields'), keywords: str('keywords') }, str('dmMessage')),
						});
					} else if (operation === 'update') {
						const fields = obj('updateFields');
						const body = automationBody(fields, String(fields.dmMessage ?? ''));
						if (!Object.keys(body).length) {
							throw new NodeOperationError(this.getNode(), 'Add at least one field to update', {
								itemIndex: i,
							});
						}
						result = await one('PATCH', `/automations/${id}`, body);
					}
				} else if (resource === 'lead') {
					result = await many('/leads', filters());
				} else if (resource === 'contact') {
					result = await many('/contacts', filters());
				} else if (resource === 'trackedLink') {
					const id = encodeURIComponent(str('trackedLinkId'));
					if (operation === 'getAll') result = await many('/tracked-links');
					else if (operation === 'get') result = await one('GET', `/tracked-links/${id}`);
					else if (operation === 'getStats') result = await one('GET', `/tracked-links/${id}/stats`);
					else if (operation === 'delete') {
						await komentlyRequest.call(this, 'DELETE', `/tracked-links/${id}`);
						result = { deleted: true, id: str('trackedLinkId') };
					} else if (operation === 'create') {
						const extra = obj('additionalFields');
						const body: IDataObject = { url: str('url') };
						for (const key of ['name', 'automation_id']) if (extra[key]) body[key] = extra[key];
						result = await one('POST', '/tracked-links', body);
					}
				} else if (resource === 'connectionLink') {
					const id = encodeURIComponent(str('connectionLinkId'));
					if (operation === 'getAll') result = await many('/connection-links');
					else if (operation === 'get') result = await one('GET', `/connection-links/${id}`);
					else if (operation === 'cancel') result = await one('POST', `/connection-links/${id}/cancel`);
					else if (operation === 'create') {
						const extra = obj('additionalFields');
						const body: IDataObject = {};
						if (str('linkName')) body.name = str('linkName');
						for (const key of ['platform', 'username', 'account_id', 'days']) {
							if (extra[key] !== undefined && extra[key] !== '') body[key] = extra[key];
						}
						result = await one('POST', '/connection-links', body);
					}
				}

				const rows = Array.isArray(result) ? result : [result];
				for (const row of rows) returnData.push({ json: row, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
