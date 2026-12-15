const Navbar = () => {
  return (
    <nav className="flex w-full border-b-[1.5px] border-b-solid border-b-gray-300">
        <ul className="md:hidden sticky flex justify-between items-center basis-[100%] p-3">
            <div className="flex items-center gap-gutter-sm">
                <img src="/logo.jpeg" className="flex h-8 w-8 items-center justify-center rounded-sm" />
                <span className="font-headline text-title-md text-light-on-surface">Prudentia</span>
            </div>
            <button className="bg-light-primary px-3 py-2 rounded-sm text-light-on-primary">Reduce My Bill</button>
        </ul>

        <ul className="hidden md:flex md:justify-around items-center sticky basis-[100%] outline outline-blue-200 w-full py-3 px-6">
            <div className="flex items-center gap-gutter-sm">
                <img src="/logo.jpeg" className="flex h-8 w-8 items-center justify-center rounded-sm" />
                <span className="font-headline text-title-md text-light-on-surface">Prudentia</span>
            </div>
            <div className="flex gap-3">
                <ul className="text-label-md hover:underline transition-colors duration-300 hover:text-light-on-surface text-light-on-background"><a href="/" target="_self">How it works</a></ul>
                <ul className="text-label-md hover:underline transition-colors duration-300 hover:text-light-on-surface text-light-on-background"><a href="/" target="_self">Savings Levers</a></ul>
                <ul className="text-label-md hover:underline transition-colors duration-300 hover:text-light-on-surface text-light-on-background"><a href="/" target="_self">Sample Report</a></ul>                
                <ul className="text-label-md hover:underline transition-colors duration-300 hover:text-light-on-surface text-light-on-background"><a href="/" target="_self">FAQ</a></ul>
            </div>
            <div>
                <button className="bg-light-primary px-3 py-2 rounded-sm text-light-on-primary">Reduce My Bill</button>
            </div>
        </ul>
    </nav>
  )
}

export default Navbar