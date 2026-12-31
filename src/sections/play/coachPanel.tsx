import {
  ButtonBase,
  CircularProgress,
  Collapse,
  Stack,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import { useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { CLASSIFICATION_COLORS } from "@/constants";
import { useCoach } from "@/hooks/useCoach";
import { asset } from "@/lib/asset";
import { openingStatus } from "@/lib/explain/openingStatus";
import ActionButton from "./actionButton";
import {
  gameAtom,
  hintArrowAtom,
  isGameInProgressAtom,
  modeAtom,
  playerColorAtom,
} from "./states";

// One owner for the practice coach, shared by the strip above the board and the action row.
export const useCoachPanel = () => {
  const game = useAtomValue(gameAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const mode = useAtomValue(modeAtom);
  const inProgress = useAtomValue(isGameInProgressAtom);
  const enabled = mode === "practice" && inProgress;
  const setHintArrow = useSetAtom(hintArrowAtom);
  const { feedback, hint, plan, busy, intent } = useCoach(
    game,
    playerColor,
    enabled
  );
  const [hintText, setHintText] = useState<{
    fen: string;
    san?: string;
  } | null>(null);
  const [planText, setPlanText] = useState<{
    fen: string;
    lines?: string[];
  } | null>(null);
  const sans = game.history().join(" ");
  const opening = useMemo(
    () => openingStatus(sans ? sans.split(" ") : [], playerColor),
    [sans, playerColor]
  );

  const fen = game.fen();
  const myTurn = game.turn() === playerColor;
  const planShown = planText?.fen === fen ? planText : null;
  const hintShown = hintText?.fen === fen ? hintText : null;

  const showPlan = async () => {
    setPlanText({ fen });
    const lines = await plan();
    setPlanText((p) => (p?.fen === fen ? { fen, lines } : p));
  };

  const showHint = async () => {
    const san = await hint();
    setHintText({ fen, san });
    if (!san) return;
    const m = new Chess(fen).move(san);
    setHintArrow({ fen, from: m.from, to: m.to });
  };

  const threat = intent?.value?.threat;
  const showThreat = threat
    ? () => setHintArrow({ fen, ...threat, color: "#e5533d" })
    : undefined;

  // Badge the player's latest move on the board while it is still the latest one.
  const lastMine = game
    .history({ verbose: true })
    .filter((m) => m.color === playerColor)
    .at(-1);
  const badge =
    feedback?.classification && lastMine?.after === feedback.after
      ? { square: feedback.to, classification: feedback.classification }
      : undefined;

  return {
    enabled,
    feedback,
    busy,
    opening,
    myTurn,
    planShown,
    hintShown,
    showPlan,
    showHint,
    badge,
    // One line about the opponent's last move, always there on your turn so the board never moves.
    opponent: {
      intent:
        intent?.value?.intent ??
        (myTurn && sans && !intent ? "Đang đọc ý đồ đối thủ…" : ""),
      solutions: intent?.value?.solutions ?? [],
      showThreat,
    },
  };
};

export type CoachPanelState = ReturnType<typeof useCoachPanel>;

// Fixed two-line strip above the board, so the board never jumps; tap for the full text.
export function CoachStrip({
  coach,
}: {
  coach: Pick<
    CoachPanelState,
    "enabled" | "feedback" | "busy" | "opening" | "planShown"
  > & { opponent?: CoachPanelState["opponent"] };
}) {
  const [open, setOpen] = useState(false);
  // New verdict or plan: start collapsed so the board stays where the thumb expects it.
  const topic = coach.planShown ? "plan" : coach.feedback?.after;
  useEffect(() => setOpen(false), [topic]);
  if (!coach.enabled) return null;
  const { feedback, busy, opening, planShown, opponent } = coach;

  let icon: React.ReactNode = null;
  let title = "Huấn luyện viên";
  let color: string | undefined;
  let lines: string[] = ["Đi một nước, huấn luyện viên sẽ nhận xét."];

  if (planShown) {
    icon = <Icon icon="mdi:compass-outline" width={22} aria-hidden />;
    title = "Nên làm gì?";
    lines = planShown.lines ?? ["Đang tìm kế hoạch…"];
    // The concrete plan is the takeaway: show it first when collapsed.
    const plan = lines.find((l) => l.startsWith("Kế hoạch"));
    if (plan) lines = [plan, ...lines.filter((l) => l !== plan)];
  } else if (feedback) {
    icon = feedback.classification && (
      <Image
        src={asset(`/icons/${feedback.classification}.png`)}
        alt=""
        width={22}
        height={22}
      />
    );
    title = `${feedback.san} — ${feedback.label}`;
    color = feedback.classification
      ? CLASSIFICATION_COLORS[feedback.classification]
      : undefined;
    lines = feedback.sentences;
  }
  if (!planShown && opening.offCourse) lines = [opening.offCourse, ...lines];
  const extra =
    !planShown && opening.name ? [`Khai cuộc: ${opening.name}`] : [];
  const solutions = opponent?.solutions ?? [];
  const canExpand =
    lines.length > 1 || extra.length > 0 || solutions.length > 0;

  return (
    <ButtonBase
      onClick={() => {
        if (!canExpand) return;
        if (!open) opponent?.showThreat?.();
        setOpen(!open);
      }}
      aria-expanded={canExpand ? open : undefined}
      aria-live="polite"
      sx={{
        width: "100%",
        display: "block",
        textAlign: "left",
        px: 1.5,
        py: 1,
        minHeight: opponent ? 88 : 64,
        bgcolor: "background.paper",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Stack direction="row" gap={1} alignItems="center">
        {icon}
        <Typography fontWeight={700} color={color} noWrap flex={1}>
          {title}
        </Typography>
        {busy && <CircularProgress size={16} aria-label="Đang phân tích" />}
        {canExpand && (
          <Icon
            icon={open ? "mdi:chevron-up" : "mdi:chevron-down"}
            width={22}
            aria-hidden
          />
        )}
      </Stack>
      <Typography variant="body2" noWrap={!open} color="text.secondary">
        {lines[0]}
      </Typography>
      <Collapse in={open}>
        <Stack gap={0.5} mt={0.5}>
          {[...lines.slice(1), ...extra].map((l) => (
            <Typography key={l} variant="body2" color="text.secondary">
              {l}
            </Typography>
          ))}
        </Stack>
      </Collapse>
      {opponent && (
        <Typography
          variant="body2"
          noWrap={!open}
          mt={open ? 1 : 0}
          minHeight={20}
        >
          {opponent.intent}
        </Typography>
      )}
      {/* The answer only on tap, so you can look for it yourself first. */}
      <Collapse in={open && solutions.length > 0}>
        <Stack gap={0.5} mt={0.5}>
          {solutions.map((l) => (
            <Typography key={l} variant="body2" color="primary.light">
              {l}
            </Typography>
          ))}
        </Stack>
      </Collapse>
    </ButtonBase>
  );
}

export function CoachActions({ coach }: { coach: CoachPanelState }) {
  if (!coach.enabled) return null;
  const { myTurn, hintShown, planShown, showHint, showPlan } = coach;
  return (
    <>
      <ActionButton
        icon="mdi:lightbulb-on-outline"
        label={hintShown ? (hintShown.san ?? "Không có") : "Gợi ý"}
        onClick={showHint}
        disabled={!myTurn}
      />
      <ActionButton
        icon="mdi:compass-outline"
        label="Nên làm gì"
        onClick={showPlan}
        disabled={!myTurn || !!planShown}
      />
    </>
  );
}
