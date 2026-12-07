import LoginLayout from "../layouts/LoginLayout";
import LoginForm from "../components/LoginForm";
import InputField from "../components/InputField";
import { useNavigate } from "react-router";
function ForgotPassword() {
  return (
    <LoginLayout>
      <LoginForm
        buttonText="Confirm"
        formTitle="Forgot password"
        api="send-password-link-email"
        formMethod="POST"
        successHeader="Password reset email sent!"
        successMessage="We've sent you an email to reset your password"
        errorMessage="Couldn't send password reset email"
      >
        <InputField iDhtmlFor="email" inputName="email" labelText="Email" />
        <p className="text-sm! text-light-100">Put in your email to create a new password.</p>
      </LoginForm>
    </LoginLayout>
  );
}

export default ForgotPassword;
