import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PreRideSimulator } from "../components/PreRideSimulator";

describe("PreRideSimulator", () => {
  it("evaluates rider and passenger safety checklist accurately and resets", () => {
    render(<PreRideSimulator />);

    expect(screen.getByText(/Safety checks incomplete/i)).toBeInTheDocument();
    expect(screen.getByText("0/100")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Rider wearing helmet/i));
    fireEvent.click(screen.getByLabelText(/Rider chin strap checked/i));
    fireEvent.click(screen.getByLabelText(/Manual helmet fit inspected/i));

    expect(screen.getByText("100/100")).toBeInTheDocument();
    expect(screen.getByText(/Checks completed/i)).toBeInTheDocument();

    // Enable passenger travelling -> becomes incomplete until passenger checks completed
    fireEvent.click(screen.getByLabelText(/Passenger travelling/i));
    expect(screen.getByText(/Safety checks incomplete/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Passenger wearing helmet/i));
    fireEvent.click(screen.getByLabelText(/Passenger chin strap checked/i));
    expect(screen.getByText(/Checks completed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Reset safety check/i }));
    expect(screen.getByText("0/100")).toBeInTheDocument();
  });
});
