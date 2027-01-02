// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ChatInput from "../components/Panel/ChatView/ChatFooter/ChatInput";

afterEach(cleanup);

function renderChatInput() {
  const onSend = vi.fn();

  function Composer() {
    const [value, setValue] = useState("");
    return (
      <ChatInput
        inputValue={value}
        setInputValue={setValue}
        handleSendMessage={onSend}
      />
    );
  }

  render(<Composer />);
  return { input: screen.getByRole("textbox"), onSend };
}

test("keeps line breaks in a pasted build log when sending", () => {
  const { input, onSend } = renderChatInput();
  const log = "Build started\nTests failed";
  fireEvent.change(input, { target: { value: log } });

  expect(input).toHaveProperty("value", log);
  fireEvent.click(screen.getByTitle("Send message"));
  expect(onSend).toHaveBeenCalledWith(log);
});

test("Enter sends unless adding a line or composing text", () => {
  const { input, onSend } = renderChatInput();
  fireEvent.change(input, { target: { value: "Build started" } });

  fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
  fireEvent.keyDown(input, { key: "Enter", isComposing: true });
  expect(onSend).not.toHaveBeenCalled();

  fireEvent.keyDown(input, { key: "Enter" });
  expect(onSend).toHaveBeenCalledExactlyOnceWith("Build started");
});
