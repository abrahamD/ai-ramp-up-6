-- Outreach pipeline stages
create type pipeline_stage as enum (
  'identified',     -- found them, not yet contacted
  'dm_sent',        -- first message sent
  'replied',        -- they responded
  'call_booked',    -- discovery call scheduled
  'proposal_sent',  -- sent a project proposal
  'won',            -- became a client
  'lost',           -- not interested or no response after follow-up
  'paused'          -- potential future contact
);

create table contacts (
  id              bigserial primary key,
  name            text not null,
  title           text,
  company         text,
  linkedin_url    text,
  email           text,
  stage           pipeline_stage not null default 'identified',
  notes           text,
  next_action     text,                 -- "Follow up on May 5"
  next_action_at  date,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create table activities (
  id          bigserial primary key,
  contact_id  bigint not null references contacts(id) on delete cascade,
  type        text not null,           -- 'dm_sent' | 'reply_received' | 'call' | 'note' | 'stage_change'
  content     text,                    -- message text, call notes, etc.
  created_at  timestamptz default now()
);

-- Auto-update updated_at on contacts
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger contacts_updated_at
  before update on contacts
  for each row execute function update_updated_at();

create index on contacts (stage);
create index on contacts (next_action_at);
create index on activities (contact_id, created_at desc);
