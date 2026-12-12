import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { donationFunds, minimumDonationAmount } from "@/lib/donation-options";

const donationPledgeInput = z.object({
  donorName: z.string().trim().min(2).max(100).regex(/^[\p{L}][\p{L}\p{M}\s.'-]*$/u),
  donorEmail: z.string().trim().email().max(254),
  amountInr: z.number().int().min(minimumDonationAmount).max(1000000),
  fund: z.enum(donationFunds),
});

export const createDonationPledge = createServerFn({ method: "POST" })
  .inputValidator((input) => donationPledgeInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("donation_pledges").insert({
      donor_name: data.donorName,
      donor_email: data.donorEmail.toLowerCase(),
      amount_inr: data.amountInr,
      fund: data.fund,
    });

    if (error) {
      console.error("Donation pledge could not be saved:", error.message);
      throw new Error("We could not save your donation request. Please try again.");
    }

    return { status: "pledged" as const };
  });