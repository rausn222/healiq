import React from "react"
import { screen, fireEvent } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import {
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
} from "@/components/ui/form"
import { renderWithForm } from "@/utils/test_utils"

function TestInput(props: Readonly<React.InputHTMLAttributes<HTMLInputElement>>) {
  return <input {...props} />
}

describe("Form components", () => {
  it("renders a form field with label and input", () => {
    renderWithForm(
      <FormItem>
        <FormItem>
          <FormField
            name="email"
            render={({ field }) => (
              <>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <TestInput {...field} />
                </FormControl>
              </>
            )}
          />
        </FormItem>
      </FormItem>
    )

    expect(screen.getByLabelText("Email")).toBeInTheDocument()
  })

  it("associates label htmlFor with input id", () => {
    renderWithForm(
      <FormItem>
        <FormItem>
          <FormField
            name="username"
            render={({ field }) => (
              <>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <TestInput {...field} data-testid="input" />
                </FormControl>
              </>
            )}
          />
        </FormItem>
      </FormItem>
    )

    const input = screen.getByTestId("input")
    const label = screen.getByText("Username")

    expect(label).toHaveAttribute("for", input.id)
  })

  it("renders description with correct aria-describedby", () => {
    renderWithForm(
      <FormItem>
        <FormItem>
          <FormField
            name="password"
            render={({ field }) => (
              <>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <TestInput {...field} data-testid="password" />
                </FormControl>
                <FormDescription>At least 8 characters</FormDescription>
              </>
            )}
          />
        </FormItem>
      </FormItem>
    )

    const input = screen.getByTestId("password")
    const description = screen.getByText(/at least 8 characters/i)

    expect(input).toHaveAttribute(
      "aria-describedby",
      description.id
    )
  })

  it("displays validation error and sets aria-invalid", async () => {
    renderWithForm(
      <FormItem>
        <FormItem>
          <FormField
            name="email"
            rules={{ required: "Email is required" }}
            render={({ field }) => (
              <>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <TestInput {...field} data-testid="email" />
                </FormControl>
                <FormMessage />
              </>
            )}
          />
        </FormItem>
      </FormItem>
    )

    const input = screen.getByTestId("email")

    fireEvent.blur(input)

    const errorMessage = await screen.findByText("Email is required")

    expect(errorMessage).toBeInTheDocument()
    expect(input).toHaveAttribute("aria-invalid", "true")
  })

  it("applies destructive styles to label when error exists", async () => {
    renderWithForm(
      <FormItem>
        <FormItem>
          <FormField
            name="name"
            rules={{ required: "Required" }}
            render={({ field }) => (
              <>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <TestInput {...field} />
                </FormControl>
                <FormMessage />
              </>
            )}
          />
        </FormItem>
      </FormItem>
    )

    fireEvent.blur(screen.getByLabelText("Name"))

    const label = await screen.findByText("Name")

    expect(label).toHaveClass("text-destructive")
  })

  it("does not render FormMessage when there is no error or children", () => {
    renderWithForm(
      <FormItem>
        <FormItem>
          <FormField
            name="nickname"
            render={({ field }) => (
              <>
                <FormLabel>Nickname</FormLabel>
                <FormControl>
                  <TestInput {...field} />
                </FormControl>
                <FormMessage />
              </>
            )}
          />
        </FormItem>
      </FormItem>
    )

    expect(screen.queryByText(/required/i)).not.toBeInTheDocument()
  })

  it("uses children as FormMessage body when no error", () => {
    renderWithForm(
      <FormItem>
        <FormItem>
          <FormField
            name="bio"
            render={({ field }) => (
              <>
                <FormLabel>Bio</FormLabel>
                <FormControl>
                  <TestInput {...field} />
                </FormControl>
                <FormMessage>Optional</FormMessage>
              </>
            )}
          />
        </FormItem>
      </FormItem>
    )

    expect(screen.getByText("Optional")).toBeInTheDocument()
  })
})
