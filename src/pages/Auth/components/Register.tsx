import register from "@actions/register";
import Button from "@components/Button/Button";
import ErrorsList from "@components/ErrorsList/ErrorsList";
import Input from "@components/Input/Input";
import { startTransition, useActionState, type FormEvent } from "react";
import ui from "@styles/ui.module.scss";
import GoogleButton from "./GoogleButton";

const Register = () => {
  const [state, action, isPending] = useActionState(register, undefined);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => {
      action(formData);
    });
  };

  return (
    <form className={ui.stack} onSubmit={handleSubmit}>
      <Input
        label="Nickname"
        type="text"
        name="nickname"
        autoComplete="username"
        errors={state?.errors?.nickname}
        isLoading={isPending}
      />
      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        errors={state?.errors?.email}
        isLoading={isPending}
      />
      <Input
        label="Password"
        type="password"
        name="password"
        autoComplete="new-password"
        errors={state?.errors?.password}
        isLoading={isPending}
      />
      <Input
        label="Repeat password"
        type="password"
        name="confirmPassword"
        autoComplete="new-password"
        errors={state?.errors?.confirmPassword}
        isLoading={isPending}
      />
      {state?.errors?.auth && <ErrorsList errors={state.errors.auth} />}
      <Button type="submit" isLoading={isPending}>
        Create account
      </Button>
      <GoogleButton />
    </form>
  );
};

export default Register;
