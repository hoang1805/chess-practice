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
} from "@mui/material";
import { useAtom } from "jotai";
import { confirmMoveAtom, drawArrowsAtom } from "@/components/board/states";

interface Props {
  open: boolean;
  onClose: () => void;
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
    <FormControlLabel
      sx={{ alignItems: "flex-start", mx: 0, gap: 1, py: 0.5 }}
      labelPlacement="start"
      control={
        <Switch checked={value} onChange={(e) => setValue(e.target.checked)} />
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

export default function SettingsDialog({ open, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Cài đặt</DialogTitle>
      <DialogContent>
        <Stack gap={1}>
          {settings.map((s) => (
            <SettingSwitch key={s.label} {...s} />
          ))}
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
