import { Heading, Link, PageHeader, Stack, Text } from '@mozabes/ygg-ui';
import { useAboutSections } from '@mozabes/ygg-sports/ui';

/** The shared About copy in the NFL's layout. The words are in ygg-sports. */
export function About() {
  return (
    <Stack gap="3xLarge" className="about">
      <PageHeader title="About this site" size="4xLarge" />

      {useAboutSections().map((s) => (
        <section key={s.title}>
          <Heading level={2} size="xLarge" className="section-title">{s.title}</Heading>
          {s.body}
        </section>
      ))}

      <Text size="small" tone="muted">
        Built with <Link href="https://ygg-ui.mikeobrien.io/">ygg-ui</Link>.
      </Text>
    </Stack>
  );
}
