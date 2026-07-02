"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { dealershipSettings } from "@/lib/placeholder-data";

export default function SettingsPage() {
  const [settings, setSettings] = useState(dealershipSettings);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your dealership profile and lead scoring thresholds"
        actions={
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            {saved ? "Saved!" : "Save Changes"}
          </Button>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Dealership Profile</CardTitle>
            <CardDescription>
              Basic information about your dealership
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Dealership Name</Label>
                <Input
                  id="name"
                  value={settings.name}
                  onChange={(e) =>
                    setSettings({ ...settings, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website URL</Label>
                <Input
                  id="website"
                  value={settings.website}
                  onChange={(e) =>
                    setSettings({ ...settings, website: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select
                  value={settings.timezone}
                  onValueChange={(value) =>
                    setSettings({ ...settings, timezone: value ?? settings.timezone })
                  }
                >
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/New_York">Eastern Time</SelectItem>
                    <SelectItem value="America/Chicago">Central Time</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Notification Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={settings.notificationEmail}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notificationEmail: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Lead Scoring Thresholds</CardTitle>
            <CardDescription>
              Configure when visitors are classified as hot, warm, or cold leads
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="hot">Hot Lead Threshold</Label>
                <Input
                  id="hot"
                  type="number"
                  min={0}
                  max={100}
                  value={settings.hotLeadThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hotLeadThreshold: Number(e.target.value),
                    })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Score {settings.hotLeadThreshold}+ = Hot lead
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="warm">Warm Lead Threshold</Label>
                <Input
                  id="warm"
                  type="number"
                  min={0}
                  max={100}
                  value={settings.warmLeadThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      warmLeadThreshold: Number(e.target.value),
                    })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Score {settings.warmLeadThreshold}–
                  {settings.hotLeadThreshold - 1} = Warm lead
                </p>
              </div>
            </div>

            <Separator />

            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-500" />
                <span>Hot: {settings.hotLeadThreshold}+</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-amber-500" />
                <span>
                  Warm: {settings.warmLeadThreshold}–
                  {settings.hotLeadThreshold - 1}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-slate-400" />
                <span>Cold: below {settings.warmLeadThreshold}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
