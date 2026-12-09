import { Button } from "@mui/material";
import { Icon } from "@iconify/react";

interface Props {
  icon: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  color?: "inherit" | "error";
}

// chess.com-style bottom action: icon over a short label, big enough for a thumb.
export default function ActionButton({
  icon,
  label,
  onClick,
  disabled,
  color = "inherit",
}: Props) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      color={color}
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 56,
        flexDirection: "column",
        gap: 0.25,
        fontSize: "0.75rem",
        lineHeight: 1.2,
        borderRadius: 2,
        bgcolor: "action.hover",
      }}
    >
      <Icon icon={icon} width={24} aria-hidden />
      <span
        style={{
          maxWidth: "100%",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
    </Button>
  );
}
