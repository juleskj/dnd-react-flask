import LoginLayout from "../layouts/LoginLayout";
import LoginForm from "../components/LoginForm";
import InputField from "../components/InputField";
import { Link, useSearchParams } from "react-router";

function Login() {
  const [searchParams] = useSearchParams();
  const fromVerified = searchParams.get("verified") === "true";
  return (
    <LoginLayout>
      {fromVerified && (
        <div className="grid gap-2">
          <h2 className="text-light-100">Your email has been successfully verified.</h2>
          <h3 className="text-light-100 font-heading">You can now log in.</h3>
        </div>
      )}
      <LoginForm
        buttonText="Login"
        formTitle="Login"
        api="login"
        formMethod="POST"
        successHeader="Welcome!"
        successMessage="You have successfully logged in!"
        errorMessage="You failed to log in"
        redirectTo={"/"}
      >
        <InputField iDhtmlFor="email" inputName="email" labelText="Email" />
        <InputField
          iDhtmlFor="password"
          type="password"
          inputName="password"
          labelText="Password"
          required={true}
          inputRequirements="min 8 characters and max 20"
          maxlength={20}
          minlength={8}
        />
        <span className="flex gap-1 text-light-100">
          <p className="text-sm!">Don't have an account?</p>
          <Link className="cursor-pointer text-sm!" to="/signup">
            Signup
          </Link>
        </span>
        <Link className="cursor-pointer text-sm! text-light-100" to="/forgot-password">
          Forgot your password?
        </Link>
      </LoginForm>
    </LoginLayout>
  );
}

export default Login;
