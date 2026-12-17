import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../Button/index.js";
import { Input } from "../Input/index.js";

export type VerificationCodeFormProps = {
  destination: string;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onRestart?: () => Promise<void>;
  digits?: number;
  resendDelaySeconds?: number;
};

export function VerificationCodeForm({
  destination,
  onVerify,
  onResend,
  onRestart,
  digits = 6,
  resendDelaySeconds = 30,
}: VerificationCodeFormProps) {
  const id = useId();
  const active = useRef(false);
  const delay = Math.max(0, resendDelaySeconds);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(delay);
  const deadline = useRef(Date.now() + delay * 1000);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => {
      setSecondsLeft(
        Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)),
      );
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const run = async (action: () => Promise<void>) => {
    if (active.current) return;
    active.current = true;
    setPending(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Verification failed. Please try again.",
      );
    } finally {
      active.current = false;
      setPending(false);
    }
  };

  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === digits) void run(() => onVerify(code));
      }}
    >
      <p className="text-sm text-txt-muted">
        Enter the {digits}-digit code sent to {destination}.
      </p>
      <label htmlFor={id}>Verification code</label>
      <Input
        id={id}
        name="code"
        value={code}
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={digits}
        pattern={`[0-9]{${digits}}`}
        disabled={pending}
        onChange={(event) =>
          setCode(event.target.value.replace(/\D/g, "").slice(0, digits))
        }
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending || code.length !== digits}>
        Verify and continue
      </Button>
      <Button
        variant="outlined"
        disabled={pending || secondsLeft > 0}
        onClick={() =>
          void run(async () => {
            await onResend();
            setCode("");
            deadline.current = Date.now() + delay * 1000;
            setSecondsLeft(delay);
          })
        }
      >
        {secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : "Resend code"}
      </Button>
      {onRestart && (
        <Button
          variant="text"
          disabled={pending}
          onClick={() => void run(onRestart)}
        >
          Use a different address
        </Button>
      )}
    </form>
  );
}
