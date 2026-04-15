"use client";

import { useState } from "react";

export function SmsBlastButton({ alertId }: { alertId: string }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const sendBlast = async () => {
    setLoading(true);
    const response = await fetch(`/api/surveillance/sms-blast/${alertId}`, {
      method: "POST",
    });
    if (response.ok) {
      setDone(true);
    }
    setLoading(false);
  };

  return (
    <button className="small-button" onClick={sendBlast} disabled={loading || done}>
      {done ? "Sent" : loading ? "Sending..." : "Send SMS Blast"}
    </button>
  );
}
