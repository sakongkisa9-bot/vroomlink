import { Link } from "@tanstack/react-router";

export function MaintenanceScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-maintenance px-6">
      <div className="max-w-lg text-center">
        <p className="text-xl font-medium text-muted-foreground">
          System Under Emergency Maintenance. Please contact administration.
        </p>
        <Link
          to="/developer"
          className="mt-4 inline-block text-sm font-medium text-muted-foreground underline underline-offset-4"
        >
          Developer control panel
        </Link>
      </div>
    </div>
  );
}

export function YardMaintenanceScreen({ yardName }: { yardName: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-6">
      <section
        role="status"
        className="mx-auto max-w-2xl rounded-2xl border bg-card p-8 text-center shadow-sm"
      >
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
          {yardName}
        </p>
        <h1 className="mt-3 text-2xl font-bold">Scheduled Maintenance</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Our technical team is currently performing scheduled maintenance and
          updates on your yard workspace. We&apos;ll be back shortly.
        </p>
      </section>
    </main>
  );
}
