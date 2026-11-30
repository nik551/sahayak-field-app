// The slice of the API the field app depends on. These are TYPE checks: vitest ignores them at runtime,
// but `pnpm typecheck` fails here if the backend renames, retypes or removes one of these fields and
// `pnpm gen:api` is re-run. That failure is the point: fix the app before it breaks for a worker.
import type { components } from "@sahayak/api-types";
import { describe, expectTypeOf, it } from "vitest";

type Schemas = components["schemas"];
type Report = Schemas["ReportOut"];

describe("API contract used by the field app", () => {
  it("ReportOut keeps the fields the app reads", () => {
    expectTypeOf<Report["id"]>().toEqualTypeOf<string>(); // UUID, generated on the phone
    expectTypeOf<Report["severity"]>().toEqualTypeOf<number>();
    expectTypeOf<Report["lat"]>().toEqualTypeOf<number>();
    expectTypeOf<Report["lon"]>().toEqualTypeOf<number>();
    expectTypeOf<Report["created_at"]>().toEqualTypeOf<string>(); // ISO 8601, UTC
    expectTypeOf<Report["received_at"]>().toEqualTypeOf<string>();
    expectTypeOf<Report["approx_location"]>().toEqualTypeOf<boolean>();
    expectTypeOf<Report["transcript_native"]>().toEqualTypeOf<string | null>();
    expectTypeOf<Report["transcript_en"]>().toEqualTypeOf<string | null>(); // always present, null until transcribed
  });

  it("report category and status are the closed sets the UI has copy for", () => {
    expectTypeOf<Report["category"]>().toEqualTypeOf<
      "flooding" | "waterlogging" | "drain_blockage" | "tree_fall" | "road_damage" | "garbage" | "other"
    >();
    expectTypeOf<Report["status"]>().toEqualTypeOf<
      "received" | "transcribing" | "open" | "assigned" | "in_progress" | "resolved" | "rejected"
    >();
  });

  it("login returns a bearer token", () => {
    expectTypeOf<Schemas["Token"]["access_token"]>().toEqualTypeOf<string>();
  });

  it("users have one of the three roles", () => {
    expectTypeOf<Schemas["UserOut"]["role"]>().toEqualTypeOf<"worker" | "supervisor" | "admin">();
  });

  it("ward lookup answers with the ward's id, number and name", () => {
    expectTypeOf<Schemas["WardOut"]>().toEqualTypeOf<{ id: number; ward_no: number; name: string }>();
  });
});
