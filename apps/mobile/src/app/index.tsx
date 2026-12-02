import { useHoliday, Lights } from "../holiday";
import Storage from "@react-native-async-storage/async-storage";
import { Redirect, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { gold, ink, paper, useAccount } from "../ui";

const completionKey = "cena-aberta:onboarding:v1";
const steps = [
  {
    topic: "EXPLORAR",
    title: "Descubra sua próxima história.",
    body: "Procure pelo título ou filtre por gênero. Selecione Meus Streamings para descobrir filmes, séries e animes nos serviços que você assina.",
  },
  {
    topic: "EPISÓDIOS",
    title: "Uma temporada de cada vez.",
    body: "Abra uma série, escolha a temporada e marque os episódios que já viu. Quando voltar, confira onde parou.",
  },
  {
    topic: "AVALIAÇÕES",
    title: "Que nota você daria?",
    body: "Dê de meia a cinco estrelas a um filme ou episódio. Escreva uma resenha e marque os spoilers antes de compartilhar.",
  },
  {
    topic: "BIBLIOTECA",
    title: "Guarde para a próxima sessão.",
    body: "Encontrou algo interessante? Marque Vou ver para guardar. Depois de assistir, registre a sessão no diário. Vale até para aquele filme que você sempre revê.",
    previewTitle: "Meu diário",
    rows: [
      ["＋", "Vou ver"],
      ["✓", "Já vi"],
      ["↻", "Vi novamente"],
    ],
  },
  {
    topic: "COMUNIDADE",
    title: "A conversa continua nos créditos.",
    body: "Leia as últimas resenhas, visite o perfil de quem escreveu e adicione amigos. No mural, acompanhe o que sua turma anda assistindo.",
    previewTitle: "Na comunidade",
    rows: [
      ["", "Resenhas"],
      ["◎", "Meus amigos"],
      ["▤", "Mural"],
    ],
  },
  {
    topic: "SÉLETE",
    title: "O que vamos ver juntos?",
    body: "Crie uma sala e convide sua turma. Cada pessoa desliza para passar ou curtir. Quando todos curtem a mesma obra, ela aparece em Veremos!",
    previewTitle: "Na sala do Sélete",
    rows: [
      ["←", "Passar"],
      ["♥", "Quero ver"],
      ["✓", "Veremos!"],
    ],
  },
];

function Preview({ step }: { step: number }) {
  const { enabled, colors } = useHoliday();
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[s.preview, enabled && { backgroundColor: colors.panel }]}
    >
      {step === 0 ? (
        <View style={s.filmstrip}>
          {[0, 1, 2].map((frame) => (
            <View key={frame} style={s.frame}>
              <View style={s.perforation} />
              <View style={s.cell}>
                {frame === 1 && (
                  <Image
                    source={require("../../assets/icon.png")}
                    style={s.mark}
                  />
                )}
              </View>
              <View style={s.perforation} />
            </View>
          ))}
        </View>
      ) : steps[step].rows ? (
        <View style={[s.panel, enabled && { backgroundColor: colors.header }]}>
          <Text style={s.panelTitle}>{steps[step].previewTitle}</Text>
          {steps[step].rows?.map(([icon, label]) => (
            <View key={label} style={s.row}>
              {label === "Resenhas" ? (
                <Image accessible={false} source={require("../../assets/profile-menu/review.png")}
                  style={{ width: 18, height: 18, tintColor: gold }} />
              ) : (
                <Text style={s.number}>{icon}</Text>
              )}
              <Text style={s.item}>{label}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={[s.panel, enabled && { backgroundColor: colors.header }]}>
          <Text style={s.micro}>
            {step === 1 ? "TEMPORADAS" : "T1 · EPISÓDIO 1"}
          </Text>
          <Text style={s.panelTitle}>
            {step === 1 ? "Temporada 1" : "Minha nota"}
          </Text>
          {step === 1 ? (
            <>
              <View style={s.row}>
                <Text style={s.number}>01</Text>
                <Text style={s.item}>Episódio 1</Text>
              </View>
              <View style={s.row}>
                <Text style={s.number}>02</Text>
                <Text style={s.item}>Episódio 2</Text>
              </View>
            </>
          ) : (
            <View style={s.score}>
              <Text style={s.stars}>
                ★★★★<Text style={{ color: "#9299a5" }}>☆</Text>
              </Text>
              <Text style={s.item}>4 de 5</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export default function Onboarding() {
  const { colors } = useHoliday();
  const { real } = useAccount();
  const [seen, setSeen] = useState<boolean | null>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    let active = true;
    Storage.getItem(completionKey)
      .then((value) => {
        if (!active) return;
        setSeen(value === "1");
      })
      .catch(() => {
        if (active) setSeen(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const pager = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  function go(next: number) {
    pager.current?.scrollTo({ x: next * width, animated: false });
    setStep(next);
  }
  async function finish() {
    try {
      await Storage.setItem(completionKey, "1");
    } catch {
      /* Navigation also works when local storage is unavailable. */
    }
    router.replace("/boas-vindas");
  }
  if (real) return <Redirect href="/explorar" />;
  if (seen === null) return null;
  if (seen) return <Redirect href="/boas-vindas" />;
  return (
    <SafeAreaView style={[s.screen, { backgroundColor: colors.bg }]}>
      <Lights />
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.brand}>
          <Image accessibilityLabel="Cena Aberta" source={require("../../assets/brand.png")} style={s.logo} />
        </View>
        <View style={s.story}>
          <View
            onLayout={(event) => {
              const w = event.nativeEvent.layout.width;
              setWidth(w);
              pager.current?.scrollTo({ x: w * step, animated: false });
            }}
          >
            {width > 0 && (
              <ScrollView
                ref={pager}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={(event) =>
                  setStep(
                    Math.max(
                      0,
                      Math.min(
                        steps.length - 1,
                        Math.round(event.nativeEvent.contentOffset.x / width),
                      ),
                    ),
                  )
                }
              >
                {steps.map((slide, i) => (
                  <View
                    key={slide.topic}
                    style={{ width, gap: 12 }}
                    accessibilityElementsHidden={i !== step}
                    importantForAccessibility={
                      i === step ? "auto" : "no-hide-descendants"
                    }
                  >
                    <Preview step={i} />
                    <Text style={s.micro}>{slide.topic}</Text>
                    <Text accessibilityRole="header" style={s.title}>
                      {slide.title}
                    </Text>
                    <Text style={s.body}>{slide.body}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
        <View style={s.footer}>
          <View
            accessible
            accessibilityLabel={`Etapa ${step + 1} de ${steps.length}`}
            style={s.track}
          >
            {steps.map((part, i) => (
              <View
                key={part.topic}
                style={[s.segment, i <= step && s.filled]}
              />
            ))}
          </View>
          <View style={s.controls}>
            {step > 0 && (
              <Pressable
                accessibilityRole="button"
                style={s.link}
                onPress={() => go(step - 1)}
              >
                <Text style={s.linkText}>Voltar</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [s.button, pressed && { opacity: 0.8 }]}
              onPress={step === steps.length - 1 ? finish : () => go(step + 1)}
            >
              <Text style={s.buttonText}>
                {step === steps.length - 1 ? "Começar" : "Avançar"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: ink },
  content: {
    flexGrow: 1,
    maxWidth: 550,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 24,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: { width: 169, height: 34, borderRadius: 5 },
  wordmark: { fontSize: 18, fontWeight: "800", color: paper },
  link: { paddingHorizontal: 8, minHeight: 48, justifyContent: "center" },
  linkText: { fontSize: 16, color: paper },
  story: { flexGrow: 1, justifyContent: "center", gap: 12 },
  preview: {
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#2c2431",
    minHeight: 236,
    justifyContent: "center",
    padding: 18,
    marginBottom: 10,
  },
  filmstrip: { flexDirection: "row", gap: 6, transform: [{ rotate: "-7deg" }] },
  frame: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#353744",
    padding: 6,
    gap: 5,
    borderRadius: 5,
  },
  cell: {
    width: "100%",
    height: 82,
    borderRadius: 3,
    backgroundColor: ink,
    alignItems: "center",
    justifyContent: "center",
  },
  perforation: {
    height: 4,
    width: "50%",
    backgroundColor: "#85818a",
    borderRadius: 2,
  },
  mark: { width: 52, height: 52 },
  micro: { color: gold, letterSpacing: 2, fontWeight: "700", fontSize: 12 },
  panel: { backgroundColor: "#1b1e29", borderRadius: 14, padding: 16, gap: 8 },
  panelTitle: { color: paper, fontSize: 22, fontWeight: "700" },
  row: {
    borderTopWidth: 1,
    borderColor: "#3d414c",
    flexDirection: "row",
    gap: 12,
    paddingTop: 7,
  },
  number: { color: gold, fontSize: 14 },
  item: { color: paper, fontSize: 15 },
  score: { gap: 4 },
  stars: { color: gold, fontSize: 30, letterSpacing: 2 },
  title: { color: paper, fontSize: 36, fontWeight: "800", lineHeight: 42 },
  body: { color: "#c7c9d0", fontSize: 17, lineHeight: 25 },
  footer: { gap: 18 },
  track: { flexDirection: "row", gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: "#424651" },
  filled: { backgroundColor: gold },
  controls: { flexDirection: "row", gap: 18 },
  button: {
    flex: 1,
    backgroundColor: gold,
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: ink, fontSize: 17, fontWeight: "700" },
});
