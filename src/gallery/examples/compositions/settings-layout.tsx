"use client"
import { useState } from "react"
import { Bell, User } from "lucide-react"
import {
  SettingRow,
  SettingsLayout,
  SettingsSection,
  Switch,
} from "@solonomous/solonomous-supr-ui"

const CATS = [
  {
    id: "account",
    label: "Account",
    icon: <User className="size-4" />,
    description: "Your profile",
  },
  {
    id: "alerts",
    label: "Alerts",
    icon: <Bell className="size-4" />,
    description: "How we tell you",
  },
]

function Demo() {
  const [cat, setCat] = useState("account")
  const [q, setQ] = useState("")
  return (
    <SettingsLayout
      categories={CATS}
      activeCategory={cat}
      onActiveCategoryChange={setCat}
      searchValue={q}
      onSearchChange={setQ}
      searchPlaceholder="Search settings"
    >
      <SettingsSection
        id="profile"
        category="account"
        title="Profile"
        description="Shown to your team."
      >
        <SettingRow
          label="Show my birthday"
          help="Colleagues see the day and month."
        >
          {(id) => <Switch aria-labelledby={id} defaultChecked />}
        </SettingRow>
      </SettingsSection>
      <SettingsSection
        id="email"
        category="alerts"
        title="Email"
        description="Where messages go."
      >
        <SettingRow
          label="Leave decisions"
          help="An email when a request is decided."
        >
          {(id) => <Switch aria-labelledby={id} />}
        </SettingRow>
      </SettingsSection>
    </SettingsLayout>
  )
}

export function Preview() {
  return <Demo />
}

export function Variants() {
  return <Demo />
}
