import { createServer, type Server } from "node:http";

export type CapturedEmail = {
  from: string;
  to: string[];
  subject: string;
  text: string;
  reply_to?: string;
};

/**
 * A stand-in for Resend.
 *
 * The only honest way to verify the order email short of sending real mail on
 * every test run: point `RESEND_BASE_URL` here and assert on exactly what
 * Resend would have received. `fail` makes it return 500 so the failure path
 * (recording `email_error` while still keeping the order) can be exercised too.
 */
export type MailServer = {
  received: CapturedEmail[];
  /** Flip to exercise the path where Resend is down but the order must survive. */
  failNext: boolean;
  reset: () => void;
  close: () => Promise<void>;
};

export function startMailServer(port: number): Promise<MailServer> {
  const state = { received: [] as CapturedEmail[], failNext: false };

  const server: Server = createServer((req, res) => {
    if (req.method !== "POST" || !req.url?.endsWith("/emails")) {
      res.writeHead(404).end();
      return;
    }

    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        state.received.push(JSON.parse(body) as CapturedEmail);
      } catch {
        // A malformed body is itself a failure the assertions should catch.
      }

      if (state.failNext) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "simulated Resend outage" }));
        return;
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ id: "test-message-id" }));
    });
  });

  return new Promise<MailServer>((resolve) => {
    server.listen(port, "127.0.0.1", () => {
      resolve({
        get received() {
          return state.received;
        },
        get failNext() {
          return state.failNext;
        },
        set failNext(value: boolean) {
          state.failNext = value;
        },
        reset() {
          state.received.length = 0;
          state.failNext = false;
        },
        close: () =>
          new Promise<void>((done) => {
            server.close(() => done());
          }),
      });
    });
  });
}

/** Fixed, because the app reads RESEND_BASE_URL once at startup. */
export const MAIL_SERVER_PORT = 54399;
