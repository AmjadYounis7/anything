export function FormError({ message }: { message: string }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="rounded-control bg-tint-danger text-danger px-4 py-3"
    >
      {message}
    </p>
  );
}
