import login from "@actions/login";
import Button from "@components/Button/Button";
import ErrorsList from "@components/ErrorsList/ErrorsList";
import Input from "@components/Input/Input";
import { startTransition, useActionState, type FormEvent } from "react";
import ui from "@styles/ui.module.scss";
import GoogleButton from "./GoogleButton";

const Login = () => {
  const [state, action, isPending] = useActionState(login, undefined);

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
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        errors={state?.errors?.email}
      />
      <Input
        label="Password"
        type="password"
        name="password"
        autoComplete="current-password"
        errors={state?.errors?.password}
      />
      {state?.errors?.auth && <ErrorsList errors={state.errors.auth} />}
      <Button type="submit" isLoading={isPending}>
        Log in
      </Button>
      <GoogleButton />
    </form>
  );
};

export default Login;
