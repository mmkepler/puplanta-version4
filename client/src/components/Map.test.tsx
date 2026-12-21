import { describe, it, vi, expect, afterEach, beforeEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useEffect, forwardRef, useImperativeHandle} from "react";
import MapView from "./Map.tsx";


/*
1.  A popup for a marker will have the address on it
2.  A popup has a title on it
3.  A popup has a link, if clicked takes you to the page of location



*/

vi.mock("react-leaflet", () => ({
  MapContainer: ({ children, center, zoom }: any) => (
    <div data-testid="map" data-center={JSON.stringify(center)} data-zoom={zoom}>{children}</div>
  ),
  TileLayer: () => null,
  Marker: ({ children, position }: any) => (
    <div data-testid="marker" data-position={JSON.stringify(position)}>{children}</div>
  ),
  Popup: ({ children }: any) => <div>{children}</div>,
  useMap: vi.fn(),
}));

const parks = [
  { position: [33.8, -84.4] as [number, number], 
    title: "Example Park", image: "example.com/location.jpg",
    address: "1313 Mockingbird Ln, Atlanta, GA 30303", 
    google: "https://maps.app.goo.gl/ihUvy2MG6k6N65jA8", 
    id: 1, 
    uuid: "abc",
    website: "w", 
    votes: {up: 6, down: 2}, 
    slug: "example-park", 
    type: "parks" },

    { position: [33.7, -84.39] as [number, number], 
    title: "Test Park", image: "example.com/location2.jpg",
    address: "732 Evergreen Terrace, Atlanta, GA 30304", 
    google: "https://maps.app.goo.gl/ihUvy2MG6k6N75jA8", 
    id: 1, 
    uuid: "a1b23c",
    website: "example.com", 
    votes: {up: 8, down: 5}, 
    slug: "test-park", 
    type: "parks" },
];


afterEach(() => {
 cleanup();
});

describe("Map tests", (() => {

  it("If there is no data sent, there are not markers", () => {
    render(
      <MemoryRouter>
        <MapView data={[]}/>
      </MemoryRouter>
    )
    expect(screen.queryAllByTestId("Marker")).toHaveLength(0);
  });

  it("There is a marker for each element in array", () => {
    render(
      <MemoryRouter>
        <MapView data={parks}/>
      </MemoryRouter>
    );

    expect(screen.queryAllByTestId("marker")).toHaveLength(2);
    const firstMarker = screen.getAllByTestId("marker")[0];
    expect(firstMarker).toBeTruthy();
    expect(firstMarker?.getAttribute("data-position")).toBe("[33.8,-84.4]");
  });

  it("If you click the marker the popup has the location name and  address on it", () => {
    const {container} = render(
      <MemoryRouter>
        <MapView data={parks}/>
      </MemoryRouter>
    );

    const mark = screen.getAllByTestId("marker")[0];
    if(!mark){
      throw new Error("marker missing");
    }

    fireEvent.click(mark);
    expect(screen.getByText("Example Park"));
    expect(screen.getByText("1313 Mockingbird Ln,"));
    //This selection will not work if there are multiple locations with the same zip code
    expect(screen.getByText("Atlanta, GA 30303"));
  });

  it("The popup has a link, if you click it you go to the page", () => {
    const {container} = render(
      <MemoryRouter initialEntries={["/map"]}>
        <Routes>
          <Route path="/map" element={ <MapView data={parks}/>} />
          <Route path="/parks/test-park" element={<p>Test park Page</p>} />
        </Routes>
      </MemoryRouter>
    );

    const mark = screen.getAllByTestId("marker")[1];
    if(!mark){
      throw new Error("Missing marker");
    }

    fireEvent.click(mark);
    const links = screen.getAllByRole("link", {name: `Vote on this ${parks[0]?.type.slice(0, -1)}`})
    const first = links[0];
    if(!links || !first){
      throw new Error("no links or first links")
    }
    fireEvent.click(first);

    expect(screen.queryByText(/Test Park Page/i));
  });

}));