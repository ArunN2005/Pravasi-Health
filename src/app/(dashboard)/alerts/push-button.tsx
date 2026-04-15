"use client";

import { useState } from "react";

export function PushToIdspButton({
  alertId,
  disabled,
}: {
  alertId: string;
  disabled: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(disabled);

  const push = async () => {
    setLoading(true);
    const response = await fetch(`/api/surveillance/push-idsp/${alertId}`, {
      method: "POST",
    });
    if (response.ok) {
      setDone(true);
    }
    setLoading(false);
  };

  return (
    <button className="small-button" onClick={push} disabled={loading || done}>
      {done ? "Pushed" : loading ? "Pushing..." : "Push to IDSP"}
    </button>
  );
}
