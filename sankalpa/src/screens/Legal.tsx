import React from 'react';
import { Linking, View } from 'react-native';
import { accounts } from '../account';
import { BUSINESS } from '../business';
import { DOC_IDS, DOC_LABELS, DocId, legal } from '../legal';
import { PLANS } from '../plans';
import { Band, Button, Card, H2, T, Top, c, st } from '../ui';
import type { Go } from '../../App';

const DOCS = legal(BUSINESS, PLANS, accounts);
/** The four policy pages as links. Shown in Settings, beside every purchase, and under each page. */
export const LegalLinks = ({ go, ids = DOC_IDS }: { go: Go; ids?: DocId[] }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 20 }}>{ids.map((id) => <Button key={id} kind="plain" label={DOC_LABELS[id]} style={{ paddingHorizontal: 0 }} onPress={() => go(id)} />)}</View>
);
export function Legal({ id, go }: { id: DocId; go: Go }) {
  const d = DOCS[id];
  return (
    <View>
      <Top title={d.title} sub={d.sub} left={<Button kind="plain" label="Settings" style={{ paddingHorizontal: 0 }} onPress={() => go('options')} />} />
      <Band style={{ paddingTop: 12, gap: 22 }}>
        {d.sections.map((x) => (
          <View key={x.h} style={{ gap: 8 }}>
            <H2>{x.h}</H2>
            {x.p?.map((t) => <T key={t} selectable>{t}</T>)}
            {x.list?.map((t) => <View key={t} style={[st.row, { alignItems: 'flex-start' }]}><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.saffron, marginTop: 9 }} /><T selectable style={{ flex: 1 }}>{t}</T></View>)}
            {x.links?.map((l) => <Button key={l.url} kind="light" label={l.label} onPress={() => Linking.openURL(l.url).catch(() => {})} />)}
          </View>
        ))}
        <Card><LegalLinks go={go} ids={DOC_IDS.filter((x) => x !== id)} /></Card>
      </Band>
    </View>
  );
}
