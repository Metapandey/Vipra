import React, { useState, useEffect } from 'react';
import {
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/Ionicons';
import { languages, nextWeek, savePlan, services, slots, type Plan } from './src/plan';

const rust = '#9a3419',
  ink = '#39271f',
  muted = '#725748',
  paper = '#fffaf2';
const tabs = [
  ['Explore', 'compass-outline'],
  ['Bookings', 'calendar-outline'],
  ['Help', 'help-circle-outline'],
  ['Profile', 'person-outline'],
] as const;
type Tab = (typeof tabs)[number][0];
type Service = (typeof services)[number];
const tips = [
  [
    'Choose a ceremony',
    'Browse the six ceremonies or try a sample consultation.',
    require('./Image/ONBOARDING-1-IMAGE.png'),
  ],
  [
    'Pick a time',
    'Use your local time. Each slot is a sample and dates are not checked against a religious calendar.',
    require('./Image/ONBOARDING-2-IMAGE.png'),
  ],
  [
    'Review your plans',
    'Reschedule or cancel under Bookings. This demo never contacts a pandit, takes payment or sends reminders.',
    require('./Image/ONBOARDING-3-IMAGE.png'),
  ],
] as const;

function Button({
  label,
  onPress,
  primary = false,
  selected,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  selected?: boolean;
}) {
  const filled = primary || selected;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={({ pressed }) => [s.button, filled && s.active, pressed && s.pressed]}
    >
      <Text style={[s.label, filled && s.white]}>{label}</Text>
    </Pressable>
  );
}

function Planner({
  service,
  initial,
  language,
  onSave,
  back,
}: {
  service: Service;
  initial?: Plan;
  language: Plan['language'];
  onSave: (plan: Plan) => void;
  back: () => void;
}) {
  const days = nextWeek();
  const [draft, setDraft] = useState<Plan>(
    initial ?? {
      service: service.name,
      date: days[0].id,
      time: slots[0],
      language,
    },
  );
  const [error, setError] = useState('');
  function change(values: Partial<Plan>) {
    setDraft({ ...draft, ...values });
    setError('');
  }
  return (
    <>
      <View style={s.row}>
        <Button label="Back" onPress={back} />
      </View>
      <Text style={s.title} accessibilityRole="header">
        {service.name}
      </Text>
      <Text style={s.body}>
        {service.detail} Allow {service.minutes} minutes.
      </Text>
      <Text style={s.sub}>Day</Text>
      <View style={s.wrap}>
        {days.map((d) => (
          <Button
            key={d.id}
            label={d.label}
            selected={d.id === draft.date}
            onPress={() => change({ date: d.id })}
          />
        ))}
      </View>
      <Text style={s.sub}>Local time</Text>
      <View style={s.wrap}>
        {slots.map((time) => (
          <Button
            key={time}
            label={time}
            selected={time === draft.time}
            onPress={() => change({ time })}
          />
        ))}
      </View>
      <Text style={s.sub}>Preferred language</Text>
      <View style={s.wrap}>
        {languages.map((value) => (
          <Button
            key={value}
            label={value}
            selected={value === draft.language}
            onPress={() => change({ language: value })}
          />
        ))}
      </View>
      <Text style={s.body}>Session only. No charge or real reservation.</Text>
      {!!error && (
        <Text accessibilityRole="alert" style={s.label}>
          {error}
        </Text>
      )}
      <Button
        primary
        label={initial ? 'Save changes' : 'Save demo booking'}
        onPress={() => {
          try {
            onSave(draft);
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Check your selection.');
          }
        }}
      />
    </>
  );
}

export default function App() {
  const wide = useWindowDimensions().width >= 670;
  const [tab, setTab] = useState<Tab>('Explore');
  const [service, setService] = useState<Service>();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [editing, setEditing] = useState<Plan>();
  const [cancel, setCancel] = useState<Plan>();
  const [language, setLanguage] = useState<Plan['language']>('Hindi');
  const [reset, setReset] = useState(false);
  const [notice, setNotice] = useState('');
  function go(next: Tab) {
    setTab(next);
    setService(undefined);
    setEditing(undefined);
    setCancel(undefined);
    setReset(false);
    setNotice('');
  }
  useEffect(() => {
    if (!service) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      setService(undefined);
      setEditing(undefined);
      return true;
    });
    return () => listener.remove();
  }, [service]);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.screen}>
        <StatusBar barStyle="dark-content" />
        <View style={s.frame}>
          <View style={s.bar}>
            <Image
              accessibilityLabel="Vipra"
              source={require('./Image/Logo.png')}
              resizeMode="contain"
              style={{ width: 92, height: 49 }}
            />
            <View style={s.row}>
              <Icon name="lock-closed-outline" size={15} color={rust} />
              <Text style={s.kicker}>LOCAL DEMO</Text>
            </View>
          </View>
          <ScrollView
            key={service?.name ?? tab}
            contentContainerStyle={[s.content, service && { gap: 10 }]}
          >
            {service ? (
              <Planner
                service={service}
                initial={editing}
                language={language}
                back={() => go(tab)}
                onSave={(draft) => {
                  setPlans(savePlan(plans, draft, editing));
                  go('Bookings');
                  setNotice(editing ? 'Changes saved.' : 'Demo booking saved.');
                }}
              />
            ) : tab === 'Explore' ? (
              <>
                <View style={s.hero}>
                  <View style={s.sun} />
                  <View style={s.ring} />
                  <View style={{ flex: 1, gap: 10 }}>
                    <Text style={s.kicker}>PANDIT CONSULTATION</Text>
                    <Text style={s.title}>Plan your{'\n'}next puja</Text>
                    <View style={s.row}>
                      <Button primary label="Find a time" onPress={() => setService(services[6])} />
                    </View>
                  </View>
                  <Image
                    source={tips[2][2]}
                    resizeMode="contain"
                    style={{ width: wide ? 165 : 104, height: wide ? 168 : 130 }}
                  />
                </View>
                <Text style={s.sub} accessibilityRole="header">
                  Ceremonies
                </Text>
                <View style={s.wrap}>
                  {services.slice(0, 6).map((item) => (
                    <Pressable
                      accessibilityRole="button"
                      key={item.name}
                      accessibilityLabel={item.name}
                      onPress={() => setService(item)}
                      style={({ pressed }) => [
                        s.card,
                        s.row,
                        { width: wide ? '49%' : '100%' },
                        pressed && s.pressed,
                      ]}
                    >
                      <View style={s.symbol}>
                        <Icon name={item.icon} size={24} color={rust} />
                      </View>
                      <View style={{ flex: 1, gap: 3 }}>
                        <Text style={s.item}>{item.name}</Text>
                        <Text style={s.small}>{item.minutes} min</Text>
                      </View>
                      <Icon name="chevron-forward" size={19} color={muted} />
                    </Pressable>
                  ))}
                </View>
                <Text style={s.small}>
                  Try a sample booking. It stays in memory until you reload or close Vipra.
                </Text>
              </>
            ) : tab === 'Bookings' ? (
              <>
                <Text style={s.title} accessibilityRole="header">
                  My bookings
                </Text>
                {!!notice && (
                  <Text accessibilityLiveRegion="polite" style={s.label}>
                    {notice}
                  </Text>
                )}
                {!plans.length && (
                  <View style={s.card}>
                    <Text style={s.item}>Your calendar is clear</Text>
                    <Text style={s.body}>Choose a ceremony to try the booking flow.</Text>
                    <Button label="Explore ceremonies" primary onPress={() => go('Explore')} />
                  </View>
                )}
                {plans.map((p) => (
                  <View style={s.card} key={p.date + p.time}>
                    <Text style={s.kicker}>
                      {p.date} / {p.time}
                    </Text>
                    <Text style={s.sub}>{p.service}</Text>
                    <Text style={s.body}>{p.language} · Demo only</Text>
                    {cancel === p ? (
                      <>
                        <Text style={s.item}>Remove this booking?</Text>
                        <View style={s.wrap}>
                          <Button label="Keep booking" onPress={() => setCancel(undefined)} />
                          <Button
                            label="Confirm cancellation"
                            primary
                            onPress={() => {
                              setPlans(plans.filter((plan) => plan !== p));
                              setCancel(undefined);
                              setNotice('Demo booking cancelled.');
                            }}
                          />
                        </View>
                      </>
                    ) : (
                      <View style={s.wrap}>
                        <Button
                          label="Reschedule"
                          onPress={() => {
                            setEditing(p);
                            setService(services.find((s) => s.name === p.service));
                          }}
                        />
                        <Button
                          label="Cancel"
                          onPress={() => {
                            setCancel(p);
                            setNotice('');
                          }}
                        />
                      </View>
                    )}
                  </View>
                ))}
              </>
            ) : tab === 'Help' ? (
              <>
                <Text style={s.title} accessibilityRole="header">
                  How Vipra works
                </Text>
                {tips.map(([title, copy, art]) => (
                  <View key={title} style={[s.card, s.row]}>
                    <Image source={art} resizeMode="contain" style={{ width: 70, height: 90 }} />
                    <View style={{ flex: 1, gap: 6 }}>
                      <Text style={s.item}>{title}</Text>
                      <Text style={s.body}>{copy}</Text>
                    </View>
                  </View>
                ))}
                <Button primary label="Explore ceremonies" onPress={() => go('Explore')} />
              </>
            ) : (
              <>
                <Text style={s.title} accessibilityRole="header">
                  Guest profile
                </Text>
                <Text style={s.body}>
                  No account required. Closing the app or reloading clears all session data.
                </Text>
                <Text style={s.sub}>Default consultation language</Text>
                <View style={s.wrap}>
                  {languages.map((l) => (
                    <Button
                      key={l}
                      selected={language === l}
                      label={l}
                      onPress={() => setLanguage(l)}
                    />
                  ))}
                </View>
                <Text style={s.body}>Applies to new bookings only.</Text>
                <View style={s.card}>
                  <Text style={s.item}>{plans.length} saved in this session</Text>
                  {reset ? (
                    <>
                      <Text style={s.body}>
                        Clear all bookings and restore the default language?
                      </Text>
                      <Button
                        label="Clear everything"
                        primary
                        onPress={() => {
                          setPlans([]);
                          setLanguage('Hindi');
                          go('Explore');
                        }}
                      />
                      <Button label="Keep my session" onPress={() => setReset(false)} />
                    </>
                  ) : (
                    <Button label="Reset session" onPress={() => setReset(true)} />
                  )}
                </View>
              </>
            )}
          </ScrollView>
          <View style={s.nav}>
            {tabs.map(([name, icon]) => {
              const active = name === tab && !service;
              return (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={name}
                  accessibilityState={{ selected: active }}
                  aria-pressed={active}
                  onPress={() => go(name)}
                  style={({ pressed }) => [s.navItem, active && s.navActive, pressed && s.pressed]}
                >
                  <Icon name={icon} color={active ? rust : muted} size={23} />
                  <Text style={[s.small, active && s.label]}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f6efe4' },
  frame: { width: '100%', maxWidth: 860, flex: 1, alignSelf: 'center', backgroundColor: paper },
  bar: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  content: { padding: 18, paddingTop: 8, gap: 16, paddingBottom: 36 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  row: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  title: { fontSize: 31, lineHeight: 39, fontWeight: '800', color: ink, letterSpacing: -1 },
  sub: { fontSize: 21, fontWeight: '700', color: ink },
  item: { fontWeight: '700', fontSize: 17, color: ink },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.1, color: rust },
  body: { color: muted, fontSize: 16, lineHeight: 23 },
  small: { color: muted, fontSize: 13, lineHeight: 19 },
  card: {
    backgroundColor: 'white',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#eddcca',
    padding: 15,
    gap: 12,
  },
  symbol: {
    height: 44,
    width: 44,
    borderRadius: 14,
    backgroundColor: '#ffeed9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 4,
    backgroundColor: '#ffe6bc',
    overflow: 'hidden',
    borderRadius: 24,
  },
  sun: {
    position: 'absolute',
    right: -26,
    width: 202,
    height: 202,
    borderRadius: 101,
    backgroundColor: '#ffcb7a',
  },
  ring: {
    position: 'absolute',
    right: -42,
    width: 234,
    height: 234,
    borderRadius: 117,
    borderWidth: 2,
    borderColor: '#fff3cc',
  },
  button: {
    minHeight: 46,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0bca3',
    justifyContent: 'center',
  },
  active: { backgroundColor: rust, borderColor: rust },
  label: { color: rust, fontWeight: '700', fontSize: 14, textAlign: 'center' },
  white: { color: 'white' },
  pressed: { opacity: 0.68 },
  nav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#eddcca',
    padding: 6,
    backgroundColor: 'white',
  },
  navItem: {
    flex: 1,
    minHeight: 60,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    borderRadius: 12,
  },
  navActive: { backgroundColor: '#fff0db' },
});
