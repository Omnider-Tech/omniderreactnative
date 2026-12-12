export {
  OmniderClient,
  DEFAULT_BASE_URI,
  type OmniderClientOptions,
} from "./client.js";
export { default } from "./client.js";

export {
  OmniderError,
  OmniderApiError,
  type JsonObject,
  type JsonValue,
} from "./errors.js";

export {
  HttpClient,
  type HttpClientOptions,
  type HttpMethod,
  type HttpRequestOptions,
  type QueryParams,
  type QueryValue,
} from "./http/http-client.js";

export {
  Contacts,
  type ContactListParams,
  type ContactFindParams,
} from "./resources/contacts.js";

export { Labels, type LabelListParams } from "./resources/labels.js";
export { Departments, type DepartmentListParams } from "./resources/departments.js";
export { Agents, type AgentListParams } from "./resources/agents.js";
export { Templates, type TemplateListParams } from "./resources/templates.js";
export {
  WhatsappTemplates,
  type WhatsappTemplateListParams,
} from "./resources/whatsapp-templates.js";

export {
  OAuth,
  type AuthorizationUrlResult,
  type CreateAuthorizationUrlParams,
  type ExchangeCodeParams,
  type RefreshParams,
} from "./resources/oauth.js";

export {
  Campaigns,
  type CampaignListParams,
} from "./resources/campaigns.js";

export {
  Channels,
  type ChannelListParams,
} from "./resources/channels.js";

export {
  Appointments,
  type AppointmentAvailabilityParams,
} from "./resources/appointments.js";

export {
  Calls,
  type CallListParams,
} from "./resources/calls.js";

export { Messages } from "./resources/messages.js";

export {
  Emails,
  type EmailListParams,
  type EmailFindParams,
  type EmailMessagesParams,
} from "./resources/emails.js";

export {
  Conversations,
  type ConversationListParams,
  type ConversationFindParams,
  type ConversationMessagesParams,
} from "./resources/conversations.js";
