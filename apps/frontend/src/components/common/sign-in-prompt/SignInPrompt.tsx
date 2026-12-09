import { SignInButton } from "@clerk/react";
import styles from "./SignInPrompt.module.css";

interface SignInPromptProps {
  action: string;
}

export function SignInPrompt({ action }: SignInPromptProps) {
  return (
    <section className={styles.prompt}>
      <p>You must be signed in to {action}.</p>
      <SignInButton mode="modal">
        <button type="button" className={styles.link}>
          Sign in to continue
        </button>
      </SignInButton>
    </section>
  );
}
