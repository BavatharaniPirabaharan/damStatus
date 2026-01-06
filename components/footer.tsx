export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-12 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-bold text-lg mb-2">Dam Status Monitor</h3>
            <p className="text-sm text-primary-foreground/80">
              Real-time monitoring of water resources across Sri Lanka's Northern Province.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">Districts</h4>
            <ul className="space-y-1 text-sm text-primary-foreground/80">
              <li>Jaffna</li>
              <li>Kilinochchi</li>
              <li>Mullaitivu</li>
              <li>Vavuniya</li>
              <li>Mannar</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">Information</h4>
            <ul className="space-y-1 text-sm text-primary-foreground/80">
              <li>Water Levels</li>
              <li>Capacity Status</li>
              <li>Alert System</li>
              <li>Historical Data</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-primary-foreground/20 pt-4 text-center text-sm text-primary-foreground/70">
          <p>&copy; 2025 Sri Lanka Dam Status Monitor. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
