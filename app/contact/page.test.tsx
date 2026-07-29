import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactPage from "./page";
import { siteConfig } from "@/lib/site-config";

describe("ContactPage", () => {
  it("links Email/GitHub/LinkedIn to the right destinations", () => {
    render(<ContactPage />);

    expect(screen.getByRole("link", { name: /email me/i })).toHaveAttribute(
      "href",
      `mailto:${siteConfig.email}`,
    );
    expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute(
      "href",
      siteConfig.social.github,
    );
    expect(screen.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
      "href",
      siteConfig.social.linkedin,
    );
  });

  it("renders the form fields with accessible labels", () => {
    render(<ContactPage />);

    expect(screen.getByLabelText("Subject")).toBeInTheDocument();
    expect(screen.getByLabelText("Your email")).toBeInTheDocument();
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
  });

  it("rejects an invalid value in the email field via native validation", () => {
    render(<ContactPage />);

    const email = screen.getByLabelText("Your email") as HTMLInputElement;
    fireEvent.change(email, { target: { value: "not-an-email" } });
    expect(email.checkValidity()).toBe(false);

    fireEvent.change(email, { target: { value: "sender@example.com" } });
    expect(email.checkValidity()).toBe(true);
  });

  describe("submitting the form", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    function fillForm() {
      fireEvent.change(screen.getByLabelText("Subject"), {
        target: { value: "Let's work together" },
      });
      fireEvent.change(screen.getByLabelText("Your email"), {
        target: { value: "sender@example.com" },
      });
      fireEvent.change(screen.getByLabelText("Message"), {
        target: { value: "Hello there" },
      });
    }

    it("POSTs the form fields to /api/contact and shows a success message", async () => {
      const fetchSpy = vi
        .spyOn(global, "fetch")
        .mockResolvedValue(
          new Response(JSON.stringify({ ok: true }), { status: 200 }),
        );

      render(<ContactPage />);
      fillForm();
      fireEvent.click(screen.getByRole("button", { name: /send/i }));

      await waitFor(() =>
        expect(screen.getByRole("status")).toHaveTextContent(/message sent/i),
      );

      expect(fetchSpy).toHaveBeenCalledWith(
        "/api/contact",
        expect.objectContaining({ method: "POST" }),
      );
      const [, options] = fetchSpy.mock.calls[0];
      expect(JSON.parse(options!.body as string)).toMatchObject({
        subject: "Let's work together",
        email: "sender@example.com",
        message: "Hello there",
        company: "",
      });
    });

    it("shows an error message when the request fails, without locking the form", async () => {
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(
          JSON.stringify({ ok: false, error: "Failed to send." }),
          { status: 502 },
        ),
      );

      render(<ContactPage />);
      fillForm();
      fireEvent.click(screen.getByRole("button", { name: /send/i }));

      await waitFor(() =>
        expect(screen.getByRole("status")).toHaveTextContent(
          /failed to send/i,
        ),
      );
      expect(screen.getByLabelText("Subject")).not.toBeDisabled();
    });
  });
});
