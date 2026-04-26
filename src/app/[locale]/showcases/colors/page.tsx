import { Text } from "@/components/ui/text"

export default function () {
  return (
    <div>
      <div className="bg-foreground flex w-full items-center p-3">
        <Text className="text-background">{"foreground"}</Text>
      </div>
      <div className="bg-background flex w-full items-center p-3">
        <Text className="text-foreground">{"background"}</Text>
      </div>
      <div className="bg-card flex w-full items-center p-3">
        <Text className="text-card-foreground">{"card"}</Text>
      </div>
      <div className="bg-popover flex w-full items-center p-3">
        <Text className="text-popover-foreground">{"popover"}</Text>
      </div>
      <div className="bg-primary flex w-full items-center p-3">
        <Text className="text-primary-foreground">{"primary"}</Text>
      </div>
      <div className="bg-secondary flex w-full items-center p-3">
        <Text className="text-secondary-foreground">{"secondary"}</Text>
      </div>
      <div className="bg-muted flex w-full items-center p-3">
        <Text className="text-muted-foreground">{"muted"}</Text>
      </div>
      <div className="bg-accent flex w-full items-center p-3">
        <Text className="text-accent-foreground">{"accent"}</Text>
      </div>
      <div className="bg-sidebar flex w-full items-center p-3">
        <Text className="text-sidebar-foreground">{"sidebar"}</Text>
      </div>
      <div className="bg-sidebar-primary flex w-full items-center p-3">
        <Text className="text-sidebar-primary-foreground">{"sidebar-primary"}</Text>
      </div>
      <div className="bg-sidebar-accent flex w-full items-center p-3">
        <Text className="text-sidebar-accent-foreground">{"sidebar-accent"}</Text>
      </div>
      <div className="bg-destructive flex w-full items-center p-3">
        <Text className="text-white">{"destructive"}</Text>
      </div>
      <div className="bg-highlighted flex w-full items-center p-3">
        <Text className="text-white">{"highlighted"}</Text>
      </div>
      <div className="bg-success flex w-full items-center p-3">
        <Text className="text-white">{"success"}</Text>
      </div>
    </div>
  )
}
