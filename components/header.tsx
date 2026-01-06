export default function Header() {
  return (
    <header className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dam Status Monitor</h1>
            <p className="text-primary-foreground/80 text-sm mt-1">Sri Lanka Water Resources</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold">Northern Province</p>
            <p className="text-primary-foreground/80">Real-time Monitoring</p>
          </div>
        </div>
      </div>
    </header>
  )
}
