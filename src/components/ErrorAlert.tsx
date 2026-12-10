import type { ApiError } from "../api/types";

type ErrorAlertProps = {
  error: ApiError;
};

export function ErrorAlert({ error }: ErrorAlertProps) {
  return (
    <div className="error" role="alert">
      <p>{error.message}</p>
      {error.fields.length > 0 ? (
        <ul>
          {error.fields.map((fieldError) => (
            <li key={`${fieldError.field}:${fieldError.message}`}>
              {fieldError.field ? <strong>{fieldError.field}: </strong> : null}
              {fieldError.message}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
