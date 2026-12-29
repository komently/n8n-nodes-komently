import type { INodeProperties } from 'n8n-workflow';

const show = (resource: string, operation: string[]) => ({ show: { resource: [resource], operation } });

export const resourceProperty: INodeProperties = {
	displayName: 'Resource',
	name: 'resource',
	type: 'options',
	noDataExpression: true,
	options: [
		{ name: 'Account', value: 'account' },
		{ name: 'Automation', value: 'automation' },
		{ name: 'Connection Link', value: 'connectionLink' },
		{ name: 'Contact', value: 'contact' },
		{ name: 'Lead', value: 'lead' },
		{ name: 'Plan and Usage', value: 'usage' },
		{ name: 'Tracked Link', value: 'trackedLink' },
	],
	default: 'automation',
};

export const operationProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['account'] } },
		options: [
			{ name: 'Get', value: 'get', description: 'Get one connected account', action: 'Get an account' },
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'List the connected Instagram accounts and Facebook Pages',
				action: 'Get many accounts',
			},
			{
				name: 'Get Posts',
				value: 'getPosts',
				description: 'List the posts of an account',
				action: 'Get the posts of an account',
			},
			{
				name: 'Sync Posts',
				value: 'syncPosts',
				description: 'Fetch the newest posts of an account now',
				action: 'Sync the posts of an account',
			},
		],
		default: 'getAll',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['automation'] } },
		options: [
			{
				name: 'Copy',
				value: 'copy',
				description: 'Copy an automation to other accounts',
				action: 'Copy an automation',
			},
			{ name: 'Create', value: 'create', description: 'Create an automation', action: 'Create an automation' },
			{ name: 'Delete', value: 'delete', description: 'Delete an automation', action: 'Delete an automation' },
			{
				name: 'Disable',
				value: 'disable',
				description: 'Switch an automation off',
				action: 'Disable an automation',
			},
			{ name: 'Enable', value: 'enable', description: 'Switch an automation on', action: 'Enable an automation' },
			{ name: 'Get', value: 'get', description: 'Get one automation', action: 'Get an automation' },
			{ name: 'Get Many', value: 'getAll', description: 'List automations', action: 'Get many automations' },
			{
				name: 'Get Results',
				value: 'getStats',
				description: 'Get the results of an automation',
				action: 'Get the results of an automation',
			},
			{ name: 'Update', value: 'update', description: 'Change an automation', action: 'Update an automation' },
		],
		default: 'create',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['connectionLink'] } },
		options: [
			{
				name: 'Cancel',
				value: 'cancel',
				description: 'Cancel a connection link so it stops working',
				action: 'Cancel a connection link',
			},
			{
				name: 'Create',
				value: 'create',
				description: 'Create a link that lets someone connect their account to your Komently',
				action: 'Create a connection link',
			},
			{ name: 'Get', value: 'get', description: 'Get one connection link', action: 'Get a connection link' },
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'List connection links',
				action: 'Get many connection links',
			},
		],
		default: 'create',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['contact'] } },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'List the people your automations have answered',
				action: 'Get many contacts',
			},
		],
		default: 'getAll',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lead'] } },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'List the email addresses your automations have collected',
				action: 'Get many leads',
			},
		],
		default: 'getAll',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['usage'] } },
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get your plan, its limits and what you have used this month',
				action: 'Get plan and usage',
			},
		],
		default: 'get',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['trackedLink'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a short link that counts clicks',
				action: 'Create a tracked link',
			},
			{ name: 'Delete', value: 'delete', description: 'Delete a tracked link', action: 'Delete a tracked link' },
			{ name: 'Get', value: 'get', description: 'Get one tracked link', action: 'Get a tracked link' },
			{ name: 'Get Clicks', value: 'getStats', description: 'Get the clicks of a tracked link', action: 'Get the clicks of a tracked link' },
			{ name: 'Get Many', value: 'getAll', description: 'List tracked links', action: 'Get many tracked links' },
		],
		default: 'create',
	},
];

/** Optional automation settings, shared by Create and Update. */
const automationOptions: INodeProperties[] = [
	{
		displayName: 'Active',
		name: 'active',
		type: 'boolean',
		default: true,
		description: 'Whether the automation is switched on',
	},
	{
		displayName: 'Buttons',
		name: 'buttons',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Button',
		default: {},
		description: 'Up to 3 link buttons under the DM',
		options: [
			{
				displayName: 'Button',
				name: 'button',
				values: [
					{
						displayName: 'Label',
						name: 'label',
						type: 'string',
						default: '',
						description: 'Up to 20 characters',
					},
					{
						displayName: 'URL',
						name: 'url',
						type: 'string',
						default: '',
						placeholder: 'https://example.com/guide',
					},
				],
			},
		],
	},
	{
		displayName: 'Case Sensitive',
		name: 'case_sensitive',
		type: 'boolean',
		default: false,
		description: 'Whether "GUIDE" and "guide" count as different keywords',
	},
	{
		displayName: 'Collect Email',
		name: 'collect_email',
		type: 'boolean',
		default: false,
		description:
			'Whether to ask for an email address before the DM is delivered. Each one becomes a lead. Cannot be combined with Require Follow.',
	},
	{
		displayName: 'Language',
		name: 'language',
		type: 'options',
		default: 'en',
		description: 'Language of the fixed lines Komently adds, such as the follow reminder',
		options: [
			{ name: 'Arabic', value: 'ar' },
			{ name: 'Chinese', value: 'zh' },
			{ name: 'Dutch', value: 'nl' },
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
			{ name: 'German', value: 'de' },
			{ name: 'Greek', value: 'el' },
			{ name: 'Indonesian', value: 'id' },
			{ name: 'Italian', value: 'it' },
			{ name: 'Japanese', value: 'ja' },
			{ name: 'Portuguese (Brazil)', value: 'pt' },
			{ name: 'Portuguese (Portugal)', value: 'pt-PT' },
			{ name: 'Spanish', value: 'es' },
		],
	},
	{
		displayName: 'More DM Versions',
		name: 'dmVersions',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Version',
		default: {},
		description: 'Other wordings of the DM. Komently uses the versions in turn; your plan decides how many are kept.',
		options: [
			{
				displayName: 'Version',
				name: 'version',
				values: [
					{
						displayName: 'Message',
						name: 'message',
						type: 'string',
						typeOptions: { rows: 3 },
						default: '',
					},
				],
			},
		],
	},
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		default: '',
		description: 'Your own label for the automation',
	},
	{
		displayName: 'Post IDs',
		name: 'post_ids',
		type: 'string',
		default: '',
		description: 'With Posts set to "Chosen Posts": post IDs separated by commas, from Account → Get Posts',
	},
	{
		displayName: 'Posts',
		name: 'scope',
		type: 'options',
		default: 'all_posts',
		description: 'Which posts the automation listens on. Not used for a DM reply automation.',
		options: [
			{ name: 'All Posts', value: 'all_posts' },
			{ name: 'Chosen Posts', value: 'posts' },
			{ name: 'Only the Next Post', value: 'next_post' },
		],
	},
	{
		displayName: 'Public Comment Replies',
		name: 'commentReplies',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Reply',
		default: {},
		description: 'The public reply under the comment. Required for a comment reply automation.',
		options: [
			{
				displayName: 'Reply',
				name: 'reply',
				values: [
					{
						displayName: 'Text',
						name: 'text',
						type: 'string',
						default: '',
						description: 'Up to 500 characters',
					},
				],
			},
		],
	},
	{
		displayName: 'Reply Delay (Seconds)',
		name: 'reply_delay_seconds',
		type: 'number',
		typeOptions: { minValue: 0 },
		default: 0,
		description: 'Seconds to wait before the public comment reply. The DM never waits.',
	},
	{
		displayName: 'Require Follow',
		name: 'require_follow',
		type: 'boolean',
		default: false,
		description: 'Whether to ask the person to follow the account before they get the DM',
	},
];

export const fieldProperties: INodeProperties[] = [
	// ---------- shared ids ----------
	{
		displayName: 'Account Name or ID',
		name: 'accountId',
		type: 'options',
		typeOptions: { loadOptionsMethod: 'getAccounts' },
		required: true,
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		displayOptions: {
			show: { resource: ['account', 'automation'], operation: ['get', 'getPosts', 'syncPosts', 'create'] },
			hide: { resource: ['automation'], operation: ['get'] },
		},
	},
	{
		displayName: 'Automation ID',
		name: 'automationId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('automation', ['get', 'update', 'delete', 'enable', 'disable', 'getStats', 'copy']),
	},
	{
		displayName: 'Tracked Link ID',
		name: 'trackedLinkId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('trackedLink', ['get', 'delete', 'getStats']),
	},
	{
		displayName: 'Connection Link ID',
		name: 'connectionLinkId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('connectionLink', ['get', 'cancel']),
	},

	// ---------- automation: create ----------
	{
		displayName: 'Type',
		name: 'type',
		type: 'options',
		default: 'comment_to_dm',
		displayOptions: show('automation', ['create']),
		options: [
			{
				name: 'Comment to DM',
				value: 'comment_to_dm',
				description: 'A comment with a keyword gets a DM, and optionally a public reply',
			},
			{
				name: 'Comment Reply',
				value: 'comment_reply',
				description: 'A comment with a keyword gets a public reply only',
			},
			{ name: 'DM Reply', value: 'dm_reply', description: 'A DM with a keyword gets a DM back' },
		],
	},
	{
		displayName: 'Keywords',
		name: 'keywords',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'guide, link',
		description: 'The words that start the automation, separated by commas (1 to 25)',
		displayOptions: show('automation', ['create']),
	},
	{
		displayName: 'DM Message',
		name: 'dmMessage',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		description: 'The DM to send, up to 1000 characters. Sent exactly as written.',
		displayOptions: { show: { resource: ['automation'], operation: ['create'], type: ['comment_to_dm', 'dm_reply'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('automation', ['create']),
		options: automationOptions,
	},

	// ---------- automation: update ----------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('automation', ['update']),
		options: [
			{
				displayName: 'DM Message',
				name: 'dmMessage',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				description: 'Replaces all DM versions, together with More DM Versions',
			},
			{
				displayName: 'Keywords',
				name: 'keywords',
				type: 'string',
				default: '',
				placeholder: 'guide, link',
				description: 'Replaces the keyword list. Separate with commas.',
			},
			...automationOptions,
		],
	},

	// ---------- automation: copy ----------
	{
		displayName: 'Copy to Account IDs',
		name: 'accountIds',
		type: 'string',
		required: true,
		default: '',
		description: '1 to 20 account IDs separated by commas, from Account → Get Many',
		displayOptions: show('automation', ['copy']),
	},
	{
		displayName: 'Posts',
		name: 'copyScope',
		type: 'options',
		default: 'all_posts',
		description: 'Which posts the copies listen on',
		displayOptions: show('automation', ['copy']),
		options: [
			{ name: 'All Posts', value: 'all_posts' },
			{ name: 'Only the Next Post', value: 'next_post' },
		],
	},

	// ---------- tracked link: create ----------
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/guide',
		description: 'The address the short link forwards to',
		displayOptions: show('trackedLink', ['create']),
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('trackedLink', ['create']),
		options: [
			{
				displayName: 'Automation ID',
				name: 'automation_id',
				type: 'string',
				default: '',
				description: 'The automation whose DMs carry this link, so clicks can be compared with DMs sent',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Your own label for the link, up to 100 characters',
			},
		],
	},

	// ---------- connection link: create ----------
	{
		displayName: 'Name',
		name: 'linkName',
		type: 'string',
		default: '',
		description: 'Who the link is for, shown to them on the link page. Required unless Reconnect Account ID is set.',
		displayOptions: show('connectionLink', ['create']),
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('connectionLink', ['create']),
		options: [
			{
				displayName: 'Days Valid',
				name: 'days',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 7,
				description: 'How long the link works',
			},
			{
				displayName: 'Instagram Username',
				name: 'username',
				type: 'string',
				default: '',
				description: 'Instagram only: the one handle this link accepts',
			},
			{
				displayName: 'Platform',
				name: 'platform',
				type: 'options',
				default: 'instagram',
				options: [
					{ name: 'Facebook', value: 'facebook' },
					{ name: 'Instagram', value: 'instagram' },
				],
			},
			{
				displayName: 'Reconnect Account ID',
				name: 'account_id',
				type: 'string',
				default: '',
				description: 'Make a reconnect link for this account instead of a link for a new one',
			},
		],
	},

	// ---------- lists: paging ----------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: {
			show: {
				resource: ['account', 'automation', 'lead', 'contact', 'trackedLink', 'connectionLink'],
				operation: ['getAll', 'getPosts'],
			},
			hide: { resource: ['account'], operation: ['getAll'] },
		},
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: {
			show: {
				resource: ['account', 'automation', 'lead', 'contact', 'trackedLink', 'connectionLink'],
				operation: ['getAll', 'getPosts'],
				returnAll: [false],
			},
			hide: { resource: ['account'], operation: ['getAll'] },
		},
	},

	// ---------- lists: filters ----------
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show('account', ['getAll']),
		options: [
			{
				displayName: 'Platform',
				name: 'platform',
				type: 'options',
				default: 'instagram',
				options: [
					{ name: 'Facebook', value: 'facebook' },
					{ name: 'Instagram', value: 'instagram' },
				],
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: 'connected',
				options: [
					{ name: 'Connected', value: 'connected' },
					{ name: 'Needs Reconnect', value: 'needs_reconnect' },
				],
			},
		],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show('automation', ['getAll']),
		options: [
			{
				displayName: 'Account ID',
				name: 'account_id',
				type: 'string',
				default: '',
				description: 'Only automations of this account',
			},
			{
				displayName: 'Active',
				name: 'active',
				type: 'boolean',
				default: true,
				description: 'Whether to return only switched-on (or only switched-off) automations',
			},
		],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show('lead', ['getAll']),
		options: [
			{
				displayName: 'Account ID',
				name: 'account_id',
				type: 'string',
				default: '',
				description: 'Only leads of this account',
			},
			{
				displayName: 'Automation ID',
				name: 'automation_id',
				type: 'string',
				default: '',
				description: 'Only leads of this automation',
			},
			{
				displayName: 'Captured Since',
				name: 'since',
				type: 'dateTime',
				default: '',
				description: 'Only leads captured at or after this time',
			},
		],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show('contact', ['getAll']),
		options: [
			{
				displayName: 'Account ID',
				name: 'account_id',
				type: 'string',
				default: '',
				description: 'Only contacts of this account',
			},
			{
				displayName: 'Active Since',
				name: 'since',
				type: 'dateTime',
				default: '',
				description: 'Only contacts whose last interaction is at or after this time',
			},
		],
	},
];
