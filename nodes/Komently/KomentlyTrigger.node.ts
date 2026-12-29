import { createHmac, timingSafeEqual } from 'crypto';
import type {
	IDataObject,
	IHookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { komentlyRequest } from './GenericFunctions';

/** Komently signs "<event_id>.<t>.<raw body>" with the webhook's secret: "t=<unix seconds>,v1=<hex>". */
function signatureIsValid(header: string, eventId: string, rawBody: string, secret: string): boolean {
	const parts: { [key: string]: string } = {};
	for (const piece of header.split(',')) {
		const at = piece.indexOf('=');
		if (at > 0) parts[piece.slice(0, at).trim()] = piece.slice(at + 1).trim();
	}
	const t = Number(parts.t);
	if (!parts.v1 || !Number.isFinite(t)) return false;
	if (Math.abs(Date.now() / 1000 - t) > 300) return false;
	const expected = createHmac('sha256', secret).update(`${eventId}.${parts.t}.${rawBody}`).digest('hex');
	const a = Buffer.from(expected, 'utf8');
	const b = Buffer.from(parts.v1, 'utf8');
	return a.length === b.length && timingSafeEqual(a, b);
}

export class KomentlyTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Komently Trigger',
		name: 'komentlyTrigger',
		icon: { light: 'file:komently.svg', dark: 'file:komently.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["events"].join(", ")}}',
		description: 'Starts the workflow when Komently captures a lead, answers a comment or loses an account connection',
		defaults: { name: 'Komently Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'komentlyApi', required: true }],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				required: true,
				default: ['lead.captured'],
				options: [
					{
						name: 'Account Disconnected',
						value: 'account.disconnected',
						description: 'Instagram or Facebook signed an account out of Komently',
					},
					{
						name: 'Automation Triggered',
						value: 'automation.triggered',
						description: 'An automation answered a comment or a message. A busy post sends many.',
					},
					{
						name: 'Lead Captured',
						value: 'lead.captured',
						description: 'Someone shared their email address through an automation',
					},
				],
			},
			{
				displayName:
					'Komently needs a public https address for this workflow and a read and write API key. It will not work on an n8n that is only reachable on localhost.',
				name: 'notice',
				type: 'notice',
				default: '',
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const stored = this.getWorkflowStaticData('node');
				if (!stored.webhookId) return false;
				const answer = await komentlyRequest.call(this, 'GET', '/webhooks');
				const url = this.getNodeWebhookUrl('default');
				const found = ((answer.data as IDataObject[]) ?? []).some(
					(hook) => hook.id === stored.webhookId && hook.url === url && hook.active !== false,
				);
				if (!found) {
					delete stored.webhookId;
					delete stored.secret;
				}
				return found;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const answer = await komentlyRequest.call(this, 'POST', '/webhooks', {
					name: 'n8n',
					url: this.getNodeWebhookUrl('default') as string,
					events: this.getNodeParameter('events') as string[],
				});
				const hook = (answer.data as IDataObject | undefined) ?? {};
				if (!hook.id) return false;
				const stored = this.getWorkflowStaticData('node');
				stored.webhookId = hook.id;
				stored.secret = hook.secret;
				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const stored = this.getWorkflowStaticData('node');
				if (stored.webhookId) {
					try {
						await komentlyRequest.call(
							this,
							'DELETE',
							`/webhooks/${encodeURIComponent(stored.webhookId as string)}`,
						);
					} catch (error) {
						this.logger.warn(`Komently webhook could not be removed: ${(error as Error).message}`);
						return false;
					}
					delete stored.webhookId;
					delete stored.secret;
				}
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const req = this.getRequestObject();
		const body = this.getBodyData();
		const stored = this.getWorkflowStaticData('node');
		const secret = stored.secret as string | undefined;

		if (secret) {
			const header = String(req.headers['x-komently-signature'] ?? '');
			const eventId = String(req.headers['x-komently-event-id'] ?? body.event_id ?? '');
			const raw = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(body);
			if (!signatureIsValid(header, eventId, raw, secret)) {
				this.getResponseObject().status(401).json({ error: 'invalid signature' });
				return { noWebhookResponse: true };
			}
		}

		return { workflowData: [this.helpers.returnJsonArray(body)] };
	}
}
