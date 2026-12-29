import type {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
} from 'n8n-workflow';

export const BASE_URL = 'https://api.komently.com/api/v1';

type Ctx = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions;

/** One call to the Komently API with the saved API key. */
export async function komentlyRequest(
	this: Ctx,
	method: IHttpRequestMethods,
	path: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<IDataObject> {
	const options: IHttpRequestOptions = { method, url: `${BASE_URL}${path}`, json: true };
	if (Object.keys(body).length) options.body = body;
	if (Object.keys(qs).length) options.qs = qs;
	const answer = await this.helpers.httpRequestWithAuthentication.call(this, 'komentlyApi', options);
	return (answer ?? {}) as IDataObject;
}

/** Follows next_cursor until the list ends or `limit` rows are collected. */
export async function komentlyRequestAll(
	this: Ctx,
	path: string,
	qs: IDataObject = {},
	limit?: number,
): Promise<IDataObject[]> {
	const rows: IDataObject[] = [];
	let cursor: string | undefined;
	do {
		const page = await komentlyRequest.call(this, 'GET', path, {}, {
			...qs,
			limit: limit ? Math.min(100, limit - rows.length) : 100,
			...(cursor ? { cursor } : {}),
		});
		rows.push(...(((page.data as IDataObject[]) ?? []) as IDataObject[]));
		cursor = (page.next_cursor as string | null) ?? undefined;
	} while (cursor && (!limit || rows.length < limit));
	return limit ? rows.slice(0, limit) : rows;
}

/** "guide, link ,price" → ["guide", "link", "price"] */
export function splitList(value: unknown): string[] {
	return String(value ?? '')
		.split(',')
		.map((v) => v.trim())
		.filter((v) => v !== '');
}
