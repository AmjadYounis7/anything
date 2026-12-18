import { useState, type ChangeEvent, type FormEvent } from "react";
import type { z } from "zod";
import { getFieldErrors } from "./auth.schemas";

type FormValues = Record<string, string>;

export function useAuthForm<Values extends FormValues, Output>(
  schema: z.ZodType<Output, Values>,
  initialValues: Values,
  onValid: (data: Output) => Promise<void>,
) {
  const [values, setValues] = useState(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const result = schema.safeParse(values);
  const errors =
    submitted && !result.success ? getFieldErrors(result.error) : {};

  const field = (name: keyof Values & string) => ({
    value: values[name],
    error: errors[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) =>
      setValues({ ...values, [name]: e.target.value }),
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setServerError("");
    if (!result.success) return;

    setIsSubmitting(true);
    try {
      await onValid(result.data);
    } catch (err) {
      setServerError((err as Error).message);
      setIsSubmitting(false);
    }
  }

  return { field, handleSubmit, isSubmitting, serverError };
}
