import {describe, vi, it, expect, beforeEach} from "vitest";
import { render, waitFor, fireEvent} from "@testing-library/react";
import Modal from "./Modal.tsx";

const mocks = vi.hoisted(() => ({
  updateVote: vi.fn(),
}));

vi.mock("../lib/context/ModalContext.js", () => ({
  userModal: () => ({ updateVote: mocks.updateVote }),
}));

vi.mock("../lib/context/AuthContext.jsx", () => ({
  userAuth: () => ({
    session: { user: { id: "user-1" } },
    userData: {},
    getUserData: vi.fn(),
  }),
}));

beforeEach(() => {
  mocks.updateVote.mockReset();
  mocks.updateVote.mockResolvedValue({ success: true });
});


describe("up and downvote tests", () => {
  it("calls updateVote when the user clicks upvote", async () => {
    const onClose = vi.fn();
    mocks.updateVote.mockResolvedValue({success: true, data: null})
    
      const { container } = render(
        <Modal
          onClose={onClose}
          data={{
            title: "Random store",
            image: null,
            storeId: 1,
            storeuuid: "store-123",
            votes: { up: 4, down: 2 },
            type: "store",
          }}
        />,
      );

      fireEvent.click(container.querySelector("#up")!);

    await waitFor(() => {
      expect(mocks.updateVote).toHaveBeenCalledWith(
        "user-1",
        { up: 4, down: 2 },
        "store-123",
        "store",
        [],
        "up",
      );

      expect(onClose).toHaveBeenCalled()
      
    });     
  });



  it("expects updateVote to be called when down button is pushed", async () => {

    const onClose = vi.fn();

    mocks.updateVote.mockResolvedValue({success: true, data: null})

    const { container } = render(
        <Modal
          onClose={onClose}
          data={{
            title: "Random store",
            image: null,
            storeId: 1,
            storeuuid: "store-123",
            votes: { up: 4, down: 2 },
            type: "store",
          }}
        />,
      );

      fireEvent.click(container.querySelector("#down")!);

    await waitFor(() => {
      expect(mocks.updateVote).toHaveBeenCalledWith(
        "user-1",
        { up: 4, down: 2 },
        "store-123",
        "store",
        [],
        "down",
      );

      expect(onClose).toHaveBeenCalled()
    });     
  })
})

describe("upVote failure shows an error message", () => {

  it("failure triggers error message render", async() => {
    const onClose = vi.fn();

    mocks.updateVote.mockResolvedValue({success: false, data: [{}]})

    const { container } = render(
        <Modal
          onClose={onClose}
          data={{
            title: "Random store",
            image: null,
            storeId: 1,
            storeuuid: "store-123",
            votes: { up: 4, down: 2 },
            type: "store",
          }}
        />,
      );

      fireEvent.click(container.querySelector("#down")!);

      await waitFor(() => {
        const error = container.querySelector("#error");

        expect(error).not.toBeNull();
        expect(error?.textContent).toBe("There was an error submitting your vote");
      })
  })

})