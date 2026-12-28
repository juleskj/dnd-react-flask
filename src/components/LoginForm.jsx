import { useState } from "react";
import Toast from "./Toast";
import Button from "./Button";
import { useNavigate } from "react-router";

export default function LoginForm({
  children,
  formTitle,
  buttonText,
  formMethod = "POST",
  successHeader,
  successMessage,
  errorMessage,
  api,
  redirectTo,
}) {
  const [showToast, setShowToast] = useState(false);
  const [toast, setToast] = useState({
    state: "success",
    toastHeader: successHeader,
    toastMessage: successMessage,
  });
  const navigate = useNavigate();

  const handleShow = () => {
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 5000);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);

    const formValues = {};
    formData.forEach((value, key) => {
      formValues[key] = value;
    });

    try {
      const response = await fetch(`/api/${api}`, {
        method: formMethod,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formValues),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || errorMessage); // use the server's message
      }

      setToast({
        state: "success",
        toastHeader: successHeader,
        toastMessage: successMessage,
      });

      form.reset();
      handleShow();

      if (redirectTo) navigate(redirectTo);
    } catch (error) {
      console.error(error);

      setToast({
        state: "error",
        toastHeader: "Something went wrong",
        toastMessage: error.message || errorMessage,
      });

      handleShow();
    }
  }

  return (
    <section>
      <Toast
        state={toast.state}
        toastMessage={toast.toastMessage && toast.toastMessage}
        toastHeader={toast.toastHeader}
        showToast={showToast}
      ></Toast>
      <h1 className="text-6xl text-left font-heading text-light-100!">
        {formTitle}
      </h1>
      <form
        onSubmit={handleSubmit}
        className="grid gap-y-4 text-left"
        method={formMethod}
      >
        {children}
        <Button buttonText={buttonText} buttonType />
      </form>
    </section>
  );
}
