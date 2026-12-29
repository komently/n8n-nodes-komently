import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class KomentlyApi implements ICredentialType {
	name = 'komentlyApi';

	displayName = 'Komently API';

	icon: Icon = {
		light: 'file:../nodes/Komently/komently.svg',
		dark: 'file:../nodes/Komently/komently.dark.svg',
	};

	documentationUrl = 'https://komently.com/developers/';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			placeholder: 'kmt_live_…',
			description:
				'Create one in Komently under Settings → API. Choose a read and write key if this workflow creates or changes anything, or uses the Komently Trigger.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.komently.com/api/v1',
			url: '/me',
			method: 'GET',
		},
	};
}
