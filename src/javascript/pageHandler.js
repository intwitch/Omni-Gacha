import { filteringHandler } from "./filteringHandler";
import { gachaBuildsOptionsHandler } from "./gachaBuildsOptionsHandler";
import { gachaCurse } from "./gachaCurse";
import { gachaItem } from "./gachaItem";
import { gachaTerm } from "./gachaTerm";
import { subMenuHandler } from "./subMenuHandler"

export { pageHandler }

import backgroundImage from "/assets/Omni_Gacha_Background.webp?url"
import tokenRandom from "/assets/items/tokens/RANDOMTICKET.webp?url&no-inline"
import tokenOne from "/assets/items/tokens/1_STAR.webp?url&no-inline"
import tokenTwo from "/assets/items/tokens/2_STAR.webp?url&no-inline"
import tokenThree from "/assets/items/tokens/3_STAR.webp?url&no-inline"
import tokenFour from "/assets/items/tokens/4_STAR.webp?url&no-inline"
import tokenFive from "/assets/items/tokens/5_STAR.webp?url&no-inline"
import tokenSix from "/assets/items/tokens/6_STAR.webp?url&no-inline"
import tokenSeven from "/assets/items/tokens/7_STAR.webp?url&no-inline"
import tokenEX from "/assets/items/tokens/EX_STAR.webp?url&no-inline"

class pageHandler {

	/**@type {filteringHandler} */
	#filteringHandler
	
	/**@type {gachaBuildsOptionsHandler} */
	#buildsOptions

	/**
	 * @type {{
	 * 	items: gachaItem[],
	 * 	curses: gachaCurse[]
	 * }}
	 */
	#history = {
		items: [],
		curses: []
	}

	#searchResults = {
		"items": [],
		"curses": []
	}

	static tokenURLs = {
		"0": tokenRandom,
		"1": tokenOne,
		"2": tokenTwo,
		"3": tokenThree,
		"4": tokenFour,
		"5": tokenFive,
		"6": tokenSix,
		"7": tokenSeven,
		"8": tokenEX,
	}

	/**
	 * @type {subMenuHandler}
	 */
	itemsSubMenuGroup = new subMenuHandler({
		"itemTokenDropdown": {
			"animation": [
				{ bottom: "-100%" },
				{ bottom: "0%" }
			],
			"options": {
				duration: 350,
				fill: "forwards"
			}
		},

		"itemsCategoryFilter": {
			"animation": [
				{ bottom: "-80%" },
				{ bottom: "0%" }
			],
			"options": {
				duration: 350,
				fill: "forwards",
			}
		},

		"itemsAdjust": {
			"animation": [
				{ top: "-40%"},
				{ top: "0%"}
			],
			"options": {
				duration: 350,
				fill: "forwards",
			}
		}
	})

	/**
	 * @type {subMenuHandler}
	 * options menu. normally this class is used for multiple but uhhhhhh, I'm not rewriting that code.
	 */
	optionsMenu = new subMenuHandler({
		"optionsMenu": {
			"animation": [
				{ right: "-20%"},
				{ right: "0"}
			],
			"options": {
				duration: 150,
				fill: "forwards",
				display: "flex"
			}
		}
	})

	/**
	 * event for a table to dispatch when redraw is wanted. Alows better handling
	 * @type {event}
	 */
	static redrawRequest = new Event("redrawRequest")

	/**
	 * async build a lot of important async things.
	 * @returns {Promise<pageHandler>} pageHandler promise
	 */
	static async build(){
		const buildsOptionsHandler = new gachaBuildsOptionsHandler()
		const filterHandler = filteringHandler.build(buildsOptionsHandler)

		const page = new pageHandler(await filterHandler, buildsOptionsHandler)
		return page
	}

	/**
	 * DO NOT USE THIS RAW, USE static .build method. need to do some async things.
	 * @param {filteringHandler} filteringHandler 
	 * @param {gachaBuildsOptionsHandler} buildsOptionsHandler 
	 */
	constructor(filteringHandler, buildsOptionsHandler){
		this.#filteringHandler = filteringHandler
		this.#buildsOptions = buildsOptionsHandler
	}

	/**
	 * for purposes of submenus sometimes clicking outside the box means you want to close the menu
	 * this function is designed to used as the callback as a listener attached to the click listening space (body)
	 * tells all the submenus to close whats currently open unless whats currently open is a submenu where currentTarget is a subelement.
	 * also returns if clickTarget is a rectangleButton to allow it's event call to handle thigns
	 * @param {Event} clickEvent
	 */
	globalClickListener(clickEvent){
		const target = clickEvent.target
		if(target.classList.contains("menuButton")) { return }

		this.itemsSubMenuGroup.closeByClickAnywhere(target)
		this.optionsMenu.closeByClickAnywhere(target)
	}

	/**
	 * update option checkboxes/other things, and then apply those changes
	 * should only be used once to initalize page
	 */
	applyAllOptions() {
		this.#initalizeBackgroundImageOption()
		this.#initalizeContentOptionsElement()

		this.populateBuildSelector();

		if(this.#buildsOptions.getOption("isNew")){
			this.#buildsOptions.removeIsNew()
			this.#buildsOptions.saveAll()
		}
	}
	/**
	 * update the background image checkbox element
	 * @param {boolean} isOn if it's on or not 
	 */
	#initalizeBackgroundImageOption(isOn = this.#buildsOptions.getOption("backgroundImage")){
		document.getElementById("optionsBackgroundToggle").checked = isOn
		this.updateBackgroundImage(isOn)
	}

	/**
	 * update the background image itself.
	 * @param {boolean} isOn 
	 */
	updateBackgroundImage(isOn = this.#buildsOptions.getOption("backgroundImage")) {
		const root = document.querySelector(":root")
		if (isOn) {
			document.body.style.backgroundImage = `url("${backgroundImage}")`;
			root.style.setProperty('--tint', "#00000066")
		}
		else {
			document.body.style.backgroundImage = "none";
			root.style.setProperty('--tint', "#00000000")
		}
	}

	backgroundImageOptionChangeListener(event){
		const isOn = event.target.checked
		this.#buildsOptions.changeOption("backgroundImage", isOn)
		this.updateBackgroundImage(isOn)
	}

	/**
	 * update the physical checkboxes with the saved options, then update the #filteringHandlers data
	 * should not be called outside of initialization
	 * @param {boolean} NSFW 
	 * @param {boolean} NSFWOnly 
	 */
	#initalizeContentOptionsElement(NSFW = this.#buildsOptions.getOption("NSFW"), NSFWOnly = this.#buildsOptions.getOption("NSFWOnly")){
		const nsfwElement = document.getElementById("nsfwCheckbox")
		const nsfwOnlyElement = document.getElementById("nsfwOnlyCheckbox")

		nsfwElement.checked = NSFW
		nsfwOnlyElement.checked = NSFWOnly

		nsfwOnlyElement.parentElement.style.visibility = nsfwElement.checked ? "visible" : "hidden"

		this.#filteringHandler.updateContentFilter()
	}

	/**
	 * conent options change listener
	 * @param {Event} event 
	 */
	contentOptionsChangeListener(event){
		const nsfwElement = document.getElementById("nsfwCheckbox")
		const nsfwOnlyElement = document.getElementById("nsfwOnlyCheckbox")

		if(event.target.parentElement.contains(nsfwElement)){
			const checked = nsfwElement.checked
			nsfwOnlyElement.parentElement.style.visibility = checked ? "visible" : "hidden"
			nsfwOnlyElement.checked = checked ? nsfwOnlyElement.checked : false
		}

		this.#buildsOptions.changeOptionMultiple({"NSFW": nsfwElement.checked, "NSFWOnly": nsfwOnlyElement.checked})
		this.#filteringHandler.updateContentFilter()
	}

	/**
	 * called by category filter checkbox parent element. uses target to avoid repeat code.
	 * @param {Event} event 
	 */
	categoryFilterChangeListener(event){
		this.#filteringHandler.updateCategoryFilter(event.target.value, event.target.checked)
		document.querySelector("#itemsCategoryFilter input").checked = false
	}

	/**
	 * called by the all checkbox only. changes everything else to match new all. stops further propigation
	 * @param {Event} event 
	 */
	categoryFilterAllChangeListener(event){
		const isAll = event.target.checked
		for(let checkbox of document.querySelectorAll("#itemsCategoryFilter input")){
			checkbox.checked = isAll;
		}
		this.#filteringHandler.resetCategoryFilter(isAll)
		event.stopPropagation()
	}

	/**
	 * update the ticket rank filter
	 * @param {Event} event with target of img or its sorrounding li
	 */
	rankFilterChangeListener(event){
		let eventTarget = event.target
		let value;

		if(eventTarget.nodeName=="IMG"){
			eventTarget = eventTarget.parentElement
		}
		if(eventTarget.nodeName=="LI"){
			value = eventTarget.value
		}
		else{
			console.error(`Bad call for rankFilterChangeListener:\n${event}`)
			return
		}

		eventTarget.parentElement.querySelector("img.selectedToken").classList.remove("selectedToken")
		eventTarget.querySelector("img").classList.add("selectedToken")

		this.adjustOff()
		this.#filteringHandler.updateRankFilter(value)
	}

	/**
	 * populate the build <selector> element with options.
	 * should be called whenever a build is added or deleted
	 */
	populateBuildSelector() {
		const select = document.getElementById("optionsBuildSelector")
		select.textContent = "" //wipe with textContent to avoid .innerHTML

		const builds = this.#buildsOptions.getOption("buildsArray")
		if (builds.length == 0) {
			console.warn("warning, no builds. something has probably gone wrong.")
			return;
		}
		for (let build of builds) {
			const option = document.createElement("option");
			option.value = build
			option.innerText = build
			select.appendChild(option)
		}

		select.value = this.#buildsOptions.getOption("build")
	}

	/**
	 * create the logic for all sort buttons
	 */
	createAllSortButtons() {
		
		//search tab
		for (let button of document.querySelectorAll("#searchItemsTable th button")) {
			button.addEventListener("click", (e) => {
				this.#searchResults.items.sort(this.compareFunctionCreator(e.currentTarget.value, (e.currentTarget.className === "ascendingButton")))
				document.querySelector(".itemsTable.searchTable").dispatchEvent(pageHandler.redrawRequest)
			})
		}
		for (let button of document.querySelectorAll("#searchCursesTable th button")) {
			button.addEventListener("click", (e) => {
				curseSearchResults.sort(this.compareFunctionCreator(e.currentTarget.value, (e.currentTarget.className === "ascendingButton")))
				document.querySelector(".cursesTable.searchTable").dispatchEvent(pageHandler.redrawRequest)
			})
		}
	}

	compareFunctionCreator(key, ascending){
		const normalCompareFunction = function(a, b){
			let value = a.get(key) > b.get(key) ? 1 : -1
			value*= ascending ? 1 : -1
			return value
		}

		/// in the case of ranks, you basically need to treat F-EX as numbers
		const rankCompareFunction = function(a, b){
			const valueLookup = {
				"F": 0,
				"E": 1,
				"D": 2,
				"C": 3,
				"B": 4,
				"A": 5,
				"S": 6,
				"SS": 7,
				"SSS": 8,
				"EX": 9
			}
			const valueA = valueLookup[a.get(key)]
			const valueB = valueLookup[b.get(key)]
			let value = valueA > valueB ? 1 : -1
			value*= ascending ? 1 : -1
			return value
		}

		const rankCompareCases = ["magic", "memetic", "might", "mind", "motion", "moxie", "mutation", "myth", "rank"]

		return (rankCompareCases.indexOf(key) != -1) ? rankCompareFunction : normalCompareFunction
	}

	/**
	 * change tab button colors then change to target tab
	 * do not override this context when passing to event listenter
	 * if this != 
	 * @param {Event} event 
	 * @param {string} targetTabID
	 * @example .addeventListener("click", (event) => { changeTabButtonListener(event, "someTabID") })
	 */
	changeTabButtonListener(event, targetTabID) {
		let root = getComputedStyle(document.querySelector(":root"))
		for (let button of document.querySelectorAll("#selector button")) {
			button.style.backgroundColor = root.getPropertyValue("--unselected-button-color")
		}
		event.currentTarget.style.backgroundColor = root.getPropertyValue("--selected-button-color")
		this.changeTabTo(targetTabID);
	}

	/**
	 * handles input validation on the event and calls createNewBuild()
	 * @param {event} event 
	 * @returns nothing
	*/
	createNewBuildEventHandler(event) {
		const value = event.target.value
		if (event.key != "Enter" || value == "") return;

		if (this.#buildsOptions.getOption("buildsArray").indexOf(value) != -1) {
			alert(`"${value}" already a build`)
			return;
		} else event.target.value = ""

		this.#buildsOptions.createNewBuild(value)
		this.populateBuildSelector()
		this.redrawAllSaveTables()
	}

	/**
	 * event handler to get value then call switchBuild()
	 * @param {Event} event
	**/
	switchBuildEventHandler(event) {
		this.#buildsOptions.switchBuild(event.currentTarget.value)
		this.redrawAllSaveTables()
	}

	/**
	 * confirm user wants to delete current build then call deleteBuild
	 * @param {Event} event
	*/
	deleteCurrentBuildListener(event){
		const currentBuild = this.#buildsOptions.getOption("build")
		if (confirm(`Are you sure you want to delete build "${currentBuild}"?`)) {
			this.#buildsOptions.deleteBuild(currentBuild)
			this.populateBuildSelector()
			this.redrawAllSaveTables()
		}
	}

	/**
	 * change tab and change home row button colors to match currently selected
	 * @param {string} targetTabID 
	 * @param {Event} event
	 */
	changeTabTo(targetTabID, event) {
		//change button
		const className = "selectedButton"
		document.querySelector("." + className).classList.remove(className)
		event.target.classList.add(className)

		//change tab
		const newTab = document.getElementById(targetTabID)
		for (let tab of document.querySelectorAll(".tabcontent")) {
			tab.style.display = "none"
		}
		newTab.style.display = "block";
	}
	/**
	 * function to call when button is clicked.
	 * only other thing that eventlistener does is redraw the table after callback function runs
	 * 
	 * @callback buttonCallback
	 * @param {gachaTerm[]} sourceDataArray
	 * @param {number} index index of calling item in sourceDataArray
	 * @param {...*} args wildcard, whatever you want to define
	 */
	
	/**
	 * redraw a table with a button, determined by the content and function arguments
	 * @param {HTMLTableElement} table 
	 * @param {(gachaTerm)[]} dataArray 
	 * @param {string|Element} buttonContent what to apppend to the button element
	 * @param {buttonCallback} buttonCallback
	 * @param {*[]} args args to pass to buttonCallback
	 */

	#redrawTableWithButton(table, dataArray, buttonContent, buttonCallback, ...args) {
		const rows = []
		const bindedCallBack = buttonCallback.bind(this)

		for(let i = 0; i < dataArray.length; i++){
			const row = dataArray[i].toFullRow()
			/**bodge for copy name hyperlink, it works, this is entire function is gonna get killed*/
			const copyLink = document.createElement("a")
			copyLink.innerText = row.firstElementChild.innerText
			row.firstElementChild.innerText = ""
			row.firstElementChild.appendChild(copyLink)
			copyLink.addEventListener("click", () => {
				pageHandler.copyItem(dataArray[i])
			})
			/**this is horrible */
			const button = document.createElement("button")
			row.appendChild(document.createElement("td")).appendChild(button)

			button.append(buttonContent)
			button.addEventListener("click", () => { 
				bindedCallBack(dataArray, i, ...args)
			})
			rows.push(row)
		}

		this.#redrawTableBody(table, rows)
	}

	/**
	 * listener to handle redrawing a history table.
	 * call using => function. do not override this.
	 * @param {event} e passed by event listener
	 * @param {string} term "items"/curses
	 */
	redrawHistoryTableListener(e, term){
		const historyDataArray = this.#history[term]

		this.#redrawTableWithButton(e.currentTarget, historyDataArray, "Save", this.#buttonCallbackSave, term)
	}

	/**
	 * listener to handle redrawing a save table.
	 * call using => function. do not override this.
	 * @param {event} e passed by event listener
	 * @param {string} term "items"/curses
	 */
	redrawSaveTableListener(e, term){
		this.#redrawTableWithButton(e.currentTarget, this.#buildsOptions.getCurrentSaved(term), "remove", this.#buttonCallbackRemove, term)
	}

	/**
	 * listener to handle redrawing a search table.
	 * call using => function. do not override this.
	 * @param {event} e passed by event listener
	 * @param {string} term "items"/curses
	 */
	redrawSearchTableListener(e, term){
		this.#redrawTableWithButton(e.currentTarget, this.#searchResults[term], "save", this.#buttonCallbackSave, term)
	}

	/**
	 * search, then dispatch search table redraw event
	 * @param {Event} e 
	 * @param {string} term 
	 */
	searchListener(e, term){
		try{
			const searchString = this.getSearchString(term);
			this.#searchResults[term] = this.#filteringHandler.searchTerm(searchString, term)
			document.querySelector(`.${term}Table.searchTable`).dispatchEvent(pageHandler.redrawRequest)
		} catch(e){
			alert(`Search failed with error: ${e}\nContact Intwitch`)
		}
	}

	/**
	 * listener to handle redrawing a roll table.
	 * call using => function. do not override this.
	 * @param {event} e passed by event listener
	 * @param {string} term "items"/curses
	 */
	redrawRollTableListener(e, term){
		this.#redrawTableBody(e.currentTarget, [this.#history[term][0].toFullRow()])
	}

	redrawItemGachaDisplay(){
		//Display basic
		const item = this.#history.items[0]
		document.querySelector("#itemGachaDisplayBasic > p").innerText = item.toString()

		//display stats
		const statsGridSpans = document.querySelectorAll("#itemGachaDisplayStats span")
		const stats = item.getMultiple("magic", "memetic", "might", "mind", "motion", "moxie", "mutation", "myth")
		for(let i = 0, span = 1; i < stats.length; i++){
			statsGridSpans[i*2 + 1].innerText = stats[i]
		}

		//display the other propertes
		const other = document.getElementById("itemGachaDisplayOther")
		const otherKeyValues = item.getTrueFormattedValues("growthType", "growthRate", "restock", "returnValue")
		let formattedOther = ""
		for(let key in otherKeyValues){
			formattedOther += `${gachaItem.formatKey(key)}: ${otherKeyValues[key]} | `
		}
		formattedOther += gachaItem.isTruthy("gift", item.get("gift")) ? `Giftable | ` : ""
		formattedOther += gachaItem.isTruthy("nsfw", item.get("nsfw")) ? `${gachaItem.formatKey("nsfw")} | ` : ""
		formattedOther = formattedOther.slice(0, -3)
		other.innerText = formattedOther

		//display tags
		document.getElementById("itemGachaDisplayTags").innerText = item.tags.toString()
	}

	redrawCurseGachaDisplay(){
		const curse = this.#history.curses[0]
		document.getElementById("curseGachaHeader").innerText = curse.getDisplayHeader();
		document.getElementById("curseGachaDescription").innerText = curse.get("description")
		document.getElementById("curseGachaResolution").innerText = curse.get("resolution")
		// capturing group 1 is amount, capturing group 2 is star level
		const regexResults = /([1-9])x ([1-9]) Star/.exec(curse.get("reward"))

		document.getElementById("curseGachaRewardAmount").innerText = `${regexResults[1]}x `
		document.querySelector("#curseGachaReward > img").src = pageHandler.tokenURLs[regexResults[2]]

		const nsfw = curse.get("nsfw")
		document.getElementById("curseGachaDisplayNSFW").innerText = nsfw ? `NSFW: Yes` : ""
	}

	/**
	 * get the proper search string for search to use
	 * @param {string} term 
	 * @returns {string}
	 */
	getSearchString(term){
		let idLookup;
		switch(term){
			case "items":
				idLookup = "searchItems"
				break;
			case "curses":
				idLookup = "searchCurses"
				break;
			default:
				throw new ReferenceError(`"${term}" invalid, use "items" or "curses"`)
				break;
		}

		const nameValue = document.getElementById(idLookup+"Name").value
		const seriesValue = document.getElementById(idLookup+ ((term == "items") ? "Series" : "Resolution")).value
		const descriptionValue = document.getElementById(idLookup+"Description").value
		const advancedValue = document.getElementById(idLookup + "Advanced").value

		let searchString = ""
		searchString += nameValue ? `name:"${nameValue}" ` : ""
		searchString += seriesValue ? (((term == "items") ? "series" : "resolution") + `:"${seriesValue}" `) : ""
		searchString += descriptionValue ? `description:"${descriptionValue}" ` : ""
		searchString += advancedValue
		searchString.trim()
		
		return searchString
	}

	/**
	 * 
	 * @param {string} tableID id of table to draw to
	 * @param {gachaTerm[]} dataArray what to draw
	 */
	redrawTable(tableID, dataArray){
		const rows = []

		for(let data of dataArray){
			rows.push(data.toFullRow())
		}
		
		this.drawTableBody(tableID, rows)
	}

	/**
	 * redraw all save tables, or just items or curses tables. determined by term
	 * any nonstandard term will be treated the same as no term at all
	 * @param {string=} term 
	 */
	redrawAllSaveTables(term){
		let classLookup = ".saveTable"
		if(term == "items" | term == "curses") classLookup += `.${term}Table`
		for(let table of document.querySelectorAll(classLookup)){
			table.dispatchEvent(pageHandler.redrawRequest)
		}
	}

	/**
	 * saveTerm and dispatch redraw request event for relevant tables
	 * @type {buttonCallback}
	 * @param {gachaTerm[]} sourceDataArray 
	 * @param {number} index 
	 * @param {string} term "items"/"curses"
	 */
	#buttonCallbackSave(sourceDataArray, index, term){
		this.#buildsOptions.saveTerm(term, sourceDataArray[index])
		this.redrawAllSaveTables(term)
	}

	/**
	 * @type {buttonCallback}
	 * @param {gachaTerm[]} sourceDataArray unused, part of how callback is called.
	 * @param {number} index index of what to remove
	 * @param {string} term "items/curses"
	 */
	#buttonCallbackRemove(sourceDataArray, index, term){
		this.#buildsOptions.removeCurrentSaved(term, index)
		this.redrawAllSaveTables(term)
	}

	/**
	 * 
	 * @param {HTMLTableElement} table table to draw to
	 * @param {HTMLTableRowElement[]} rows what to draw in it
	 */
	#redrawTableBody(table, rows){
		const tbody = table.querySelector(`tbody`)
		tbody.innerText = ""

		for(let row of rows){
			tbody.appendChild(row)
		}
	}

	/**
	 * export current build to txt file
	 */
	exportSaved() {

		let text = "<ITEMS>\n\n\n";

		for (let item of this.#buildsOptions.getCurrentSavedItems()) {
			text += `${item}\n\n`;
		}

		text += "\n<CURSES>\n\n";
		for (let curse of this.#buildsOptions.getCurrentSavedCurses()) {
			text += `${curse}\n\n`;
		}

		console.log(text)

		var link = document.createElement("a");
		var file = new Blob([text], { type: 'text/plan' });
		link.href = URL.createObjectURL(file)
		link.download = "Omni Gacha rolls.txt"
		link.click();
		URL.revokeObjectURL(link.href);
	}


	/**
	 * get a random result, dispatch proper redrawRequest events
	 * @param {string} term "items"/"curses"
	 */
	roll(term) {
		try {
			const rollDisplay = (term == "items") ? document.getElementById("itemGachaDisplay") : document.getElementById("curseGachaDisplay")
			const result = this.#filteringHandler.getRandomTerm(term)

			this.#history[term].unshift(result)

			// history[0] is the current item
			document.querySelector(`.historyTable.${term}Table`).dispatchEvent(pageHandler.redrawRequest)
			rollDisplay.dispatchEvent(pageHandler.redrawRequest)
		}
		catch ({ name, message }) {
			alert(`${name}\n${message}`)
		}
	}

	saveLatest(term){
		try{
			this.#buildsOptions.saveTerm(term, this.#history[term][0])
			this.redrawAllSaveTables(term)
		}
		catch(e){
			console.log("tried to save nothing: " + e.name)
		}
	}

	copyLatestItem(){
		try{
			pageHandler.copyItem(this.#history.items[0])
		}
		catch(e){
			console.log("tried to copy nothing: " + e.name)
		}
	}


	static copyItem(item){
		navigator.clipboard.writeText(item.toString())
	}

	changeSearchTab(term){
		const itemsTab = document.getElementById("searchItems")
		const cursesTab = document.getElementById("searchCurses")
		const targetTab = (term == "items") ? itemsTab : cursesTab

		itemsTab.style.display = "none"
		cursesTab.style.display = "none"
		targetTab.style.display = "block"
	}
	
	/**
	 * if true display radio buttons
	 * if unchecked hide them, clear checked, and reset filters accordingly
	 * @param {boolean} on
	 */
	toggleAdjust(on){
		const radioSection = document.querySelector("#itemsAdjust > .radio-inputs")
		radioSection.style.display = on ? "flex" : "none";

		if(!on){
			for(let radio of radioSection.querySelectorAll("input")){
				radio.checked = false
			}
			this.#filteringHandler.adjustRankClear()

		} else{
			const filters = this.#filteringHandler.starLevelToFilters()
			const labels = radioSection.querySelectorAll("label span")
			for(let i = 0; i < labels.length; i++){
				labels[i].innerText = filters[i]
			}
		}
	}

	/**
	 * turn off adjust and uncheck the box
	 */
	adjustOff(){
		document.getElementById("itemsAdjustToggle").checked = false
		this.toggleAdjust(false)
	}

	/**
	 * when called, get value of radio box that changed
	 * then do that new star level
	 * @param {event} e callback event
	 */
	adjustSelectionListener(e){
		const value = parseInt(e.target.value)
		this.#filteringHandler.adjustRankFilter(value)
	}

	/**
	 * clear search results and redraw table
	 * @param {string} term "items"/"curses" 
	 */
	clearSearchResults(term){
		this.#searchResults[term] = []
		document.getElementById(`${term == "items" ? "searchItemsTable" : "searchCursesTable"}`).dispatchEvent(pageHandler.redrawRequest)
	}
}