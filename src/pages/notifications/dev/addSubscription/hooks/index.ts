// Hooks
import { useState } from "react";
import {
  useNotificationLoaders,
  useNotificationsCtx,
  useNotificationWrite,
} from "../../hooks";
import { useToast } from "../../../../../components/toasts/hooks/useToast";

// API
import { createSubscription } from "../../../../../api/notifications";

// Utils
import { ALREADY_EXISTS } from "../utils";

// Interfaces
import type {
  CreatedResp,
  CreateSubscriptionRequest,
} from "../../../../../interfaces/notifications";

/**
 * Adds a subscription, then re-reads the list, since the answer is only an id.
 * `onDone` runs once it went through.
 */
export const useCreateSubscription = (onDone: () => void) => {
  const ctx = useNotificationsCtx();
  const write = useNotificationWrite();
  const load = useNotificationLoaders();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const create = (body: CreateSubscriptionRequest) => {
    if (saving) return;
    setSaving(true);
    write<CreatedResp>(
      createSubscription(ctx.url, ctx.token, body),
      "Could not add the subscription",
    )
      .then((res) => {
        if (!res) return;
        toast.success(
          res.msg === ALREADY_EXISTS
            ? "Already subscribed. It's on."
            : "Subscription added",
        );
        load.loadSubscriptions();
        onDone();
      })
      .finally(() => setSaving(false));
  };

  return { saving, create };
};
