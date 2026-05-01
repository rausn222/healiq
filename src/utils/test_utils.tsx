import { useForm } from "react-hook-form"
import { render } from "@testing-library/react"
import { Form } from "@/components/ui/form"

export function renderWithForm(ui: React.ReactNode) {
  const Wrapper = ({ children }: { children: React.ReactNode }) => {
    const form = useForm({
      mode: "onBlur",        // ✅ CRITICAL
      reValidateMode: "onBlur",
    })

    return <Form {...form}>{children}</Form>
  }

  return render(ui, { wrapper: Wrapper })
}