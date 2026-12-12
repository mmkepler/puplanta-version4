import { describe, expect, it, vi} from "vitest";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Stores from "./Stores.tsx";

/*
Things to test
1. does the map load
2. do the parks load
*/
const mocks = vi.hoisted(() => ({
  select: vi.fn(),
}));

vi.mock("../lib/supabase.js", () => ({
  default: {
    from: vi.fn(() => ({
      select: mocks.select,
    })),
  },
}));

describe("checking renders on Stores", () => {
  it("map renders", () => {
    mocks.select.mockResolvedValue({
    data: [
      {
        id: 1,
        uuid: "store-1",
        lat: 33.75,
        lng: -84.39,
        title: "Test Store",
        image: "",
        address: "123 Store Road, Atlanta, GA",
        google: "",
        website: "",
        votes: 0,
        slug: "test-Store",
      },
    ]
  });

    const { container } = render(
    <MemoryRouter>
      <Stores />
    </MemoryRouter>,
  );

    expect(container.querySelector("#map")).not.toBeNull();
  })

  it("renders park cards from array", async () => {
    mocks.select.mockResolvedValue({
      data: [
        {
          id: 1,
          uuid: "store-1",
          lat: 33.75,
          lng: -84.39,
          title: "Test Store",
          image: "",
          address: "123 Store Road, Atlanta, GA",
          google: "",
          website: "",
          votes: 0,
          slug: "test-store",
        }
      ]
    });

    const { container } = render(
      <MemoryRouter>
        <Stores />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        container.querySelectorAll("#stores-ul > li").length,
      ).toBeGreaterThan(0);
    });
  });

})