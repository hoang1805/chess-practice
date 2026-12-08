import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
  MenuItem,
  TextField,
  Box,
} from "@mui/material";
import { useAtom } from "jotai";
import Image from "next/image";
import {
  boardHueAtom,
  confirmMoveAtom,
  drawArrowsAtom,
  pieceSetAtom,
} from "@/components/board/states";
import Slider from "@/components/slider";
import { PIECE_SETS } from "@/constants";
import { asset } from "@/lib/asset";

interface Props {
  open: boolean;
  onClose: () => void;
  darkMode: boolean;
  switchDarkMode: () => void;
}

const settings = [
  {
    atom: confirmMoveAtom,
    label: "Xác nhận nước đi",
    help: "Thả quân xong phải bấm ✓ mới đi, tránh lỡ tay.",
  },
  {
    atom: drawArrowsAtom,
    label: "Vẽ mũi tên",
    help: "Hiện nút bút chì cạnh bàn cờ để vẽ mũi tên và đánh dấu ô.",
  },
];

function SettingSwitch({ atom, label, help }: (typeof settings)[number]) {
  const [value, setValue] = useAtom(atom);
  return (
    <LabeledSwitch
      label={label}
      help={help}
      value={value}
      onChange={setValue}
    />
  );
}

function LabeledSwitch({
  label,
  help,
  value,
  onChange,
}: {
  label: string;
  help: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <FormControlLabel
      sx={{ alignItems: "flex-start", mx: 0, gap: 1, py: 0.5 }}
      labelPlacement="start"
      control={
        <Switch checked={value} onChange={(e) => onChange(e.target.checked)} />
      }
      label={
        <Stack>
          <Typography>{label}</Typography>
          <Typography variant="body2" color="text.secondary">
            {help}
          </Typography>
        </Stack>
      }
      slotProps={{ typography: { flex: 1 } }}
    />
  );
}

export default function SettingsDialog({
  open,
  onClose,
  darkMode,
  switchDarkMode,
}: Props) {
  const [pieceSet, setPieceSet] = useAtom(pieceSetAtom);
  const [boardHue, setBoardHue] = useAtom(boardHueAtom);
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Cài đặt</DialogTitle>
      <DialogContent>
        <Stack gap={1}>
          {settings.map((s) => (
            <SettingSwitch key={s.label} {...s} />
          ))}
          <LabeledSwitch
            label="Giao diện tối"
            help="Nền tối dễ nhìn hơn vào buổi tối."
            value={darkMode}
            onChange={switchDarkMode}
          />
          <TextField
            select
            label="Bộ quân"
            value={pieceSet}
            onChange={(e) =>
              setPieceSet(e.target.value as (typeof PIECE_SETS)[number])
            }
            sx={{ mt: 1 }}
          >
            {PIECE_SETS.map((name) => (
              <MenuItem key={name} value={name} sx={{ minHeight: 44 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Image
                    loading="lazy"
                    src={asset(`/piece/${name}/wN.svg`)}
                    alt=""
                    width={24}
                    height={24}
                  />
                  {name}
                </Box>
              </MenuItem>
            ))}
          </TextField>
          <Slider
            label="Màu bàn cờ"
            value={boardHue}
            setValue={setBoardHue}
            min={0}
            max={360}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ minHeight: 44 }}>
          Xong
        </Button>
      </DialogActions>
    </Dialog>
  );
}
