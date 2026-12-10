import { Heading, Link, PageHeader, Stack, Text } from '@mozabes/ygg-ui';

/** Placeholder copy, marked so it's easy to find and replace. */
function Draft({ children }: { children: string }) {
  return <Text tone="muted" className="draft">[Draft] {children}</Text>;
}

/** Why the site exists. Scaffolded: Mike fills in the words. */
export function About() {
  return (
    <Stack gap="3xLarge" className="about">
      <PageHeader title="About this site" size="4xLarge" subtitle="Why ygg-nfl exists." />

      <section>
        <Heading level={2} size="xLarge" className="section-title">Why this exists</Heading>
        <Draft>The short version: I wanted one place that answers “when is the game, and where can I watch it?”</Draft>
      </section>

      <section>
        <Heading level={2} size="xLarge" className="section-title">Why is this so hard?</Heading>
        <Draft>The rant: regional CBS and FOX maps, Thursday on Prime, Christmas on Netflix, Sunday Ticket, blackouts, and every network’s own app.</Draft>
      </section>

      <section>
        <Heading level={2} size="xLarge" className="section-title">What this site does about it</Heading>
        <Draft>Follow your teams, say where you live and what you pay for, and every game tells you how you can watch it.</Draft>
      </section>

      <section>
        <Heading level={2} size="xLarge" className="section-title">Where the data comes from</Heading>
        <Text>
          Schedules, scores, standings and box scores come from ESPN’s public data; highlights are the NFL’s own videos on YouTube. TV listings
          are whatever the schedule says, run through hand-written rules about who can see what. Nothing here is official.
        </Text>
      </section>

      <Text size="small" tone="muted">
        Built with <Link href="https://github.com/mozabes/ygg-ui">ygg-ui</Link>.
      </Text>
    </Stack>
  );
}
