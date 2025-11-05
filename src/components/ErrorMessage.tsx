interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className="error-message">
      <div style={{ fontWeight: "bold", marginBottom: "10px" }}>Error:</div>
      <div>{message}</div>
      <div style={{ marginTop: "10px", fontSize: "12px", opacity: 0.8 }}>
        Check the console for more details
      </div>
    </div>
  );
}

