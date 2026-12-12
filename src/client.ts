import { HttpClient } from "./http/http-client.js";
import { Agents } from "./resources/agents.js";
import { Appointments } from "./resources/appointments.js";
import { Calls } from "./resources/calls.js";
import { Campaigns } from "./resources/campaigns.js";
import { Channels } from "./resources/channels.js";
import { Contacts } from "./resources/contacts.js";
import { Conversations } from "./resources/conversations.js";
import { Departments } from "./resources/departments.js";
import { Emails } from "./resources/emails.js";
import { Labels } from "./resources/labels.js";
import { Messages } from "./resources/messages.js";
import { OAuth } from "./resources/oauth.js";
import { Templates } from "./resources/templates.js";
import { WhatsappTemplates } from "./resources/whatsapp-templates.js";

export type OmniderClientOptions = {
  baseUri?: string;
  timeoutMs?: number;
  /** Override fetch (tests / custom runtimes). */
  fetch?: typeof fetch;
};

export const DEFAULT_BASE_URI = "https://rest.omnider.com";

/**
 * Omnider REST API client.
 *
 * Empty `apiKey` is allowed for OAuth bootstrap (`oauth.createAuthorizationUrl`).
 */
export class OmniderClient {
  readonly apiKey: string;
  readonly baseUri: string;
  readonly contacts: Contacts;
  readonly oauth: OAuth;
  readonly labels: Labels;
  readonly departments: Departments;
  readonly agents: Agents;
  readonly templates: Templates;
  readonly whatsappTemplates: WhatsappTemplates;
  readonly campaigns: Campaigns;
  readonly channels: Channels;
  readonly appointments: Appointments;
  readonly calls: Calls;
  readonly messages: Messages;
  readonly emails: Emails;
  readonly conversations: Conversations;

  private readonly http: HttpClient;

  constructor(apiKey: string = "", options: OmniderClientOptions = {}) {
    this.apiKey = apiKey;
    this.baseUri = (options.baseUri ?? DEFAULT_BASE_URI).replace(/\/$/, "");
    this.http = new HttpClient({
      baseUri: this.baseUri,
      apiKey: this.apiKey,
      timeoutMs: options.timeoutMs,
      fetchImpl: options.fetch,
    });
    this.contacts = new Contacts(this.http);
    this.oauth = new OAuth(this.http);
    this.labels = new Labels(this.http);
    this.departments = new Departments(this.http);
    this.agents = new Agents(this.http);
    this.templates = new Templates(this.http);
    this.whatsappTemplates = new WhatsappTemplates(this.http);
    this.campaigns = new Campaigns(this.http);
    this.channels = new Channels(this.http);
    this.appointments = new Appointments(this.http);
    this.calls = new Calls(this.http);
    this.messages = new Messages(this.http);
    this.emails = new Emails(this.http);
    this.conversations = new Conversations(this.http);
  }
}

export default OmniderClient;
