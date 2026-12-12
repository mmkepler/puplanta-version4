import { describe, expect, it, vi} from "vitest";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import Parks from "./Parks.tsx";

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

describe("checking renders on Parks", () => {
  it("map renders", () => {
    mocks.select.mockResolvedValue({
    data: [
      {
        id: 1,
        uuid: "park-1",
        lat: 33.75,
        lng: -84.39,
        title: "Test Park",
        image: "",
        address: "123 Park Road, Atlanta, GA",
        google: "",
        website: "",
        votes: 0,
        slug: "test-park",
      },
    ]
  });

    const { container } = render(
    <MemoryRouter>
      <Parks />
    </MemoryRouter>,
  );

    expect(container.querySelector("#map")).not.toBeNull();
  })

  it("renders park cards from array", async () => {
    mocks.select.mockResolvedValue({
      data: [
        {
          id: 1,
          uuid: "park-1",
          lat: 33.75,
          lng: -84.39,
          title: "Test Park",
          image: "",
          address: "123 Park Road, Atlanta, GA",
          google: "",
          website: "",
          votes: 0,
          slug: "test-park",
        },
      ]
    });

    const { container } = render(
      <MemoryRouter>
        <Parks />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        container.querySelectorAll("#parks-ul > li").length,
      ).toBeGreaterThan(0);
    });
  });

})