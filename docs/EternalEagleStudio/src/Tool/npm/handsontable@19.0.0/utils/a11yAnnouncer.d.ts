/**
 * How urgently an announcement interrupts the screen reader. `assertive` interrupts the current
 * speech, `polite` waits for the screen reader to finish.
 */
export type AnnouncementPoliteness = 'assertive' | 'polite';
/**
 * Installs the a11y announcer elements (an assertive and a polite live region) into the provided root
 * portal element. Only one pair is created, so it is reused across multiple Handsontable instances.
 * Both regions exist before anything is announced through them, because some screen readers ignore
 * the first update of a live region that was added to the page a moment earlier.
 *
 * @param {HTMLElement} rootPortalElement The root element where the announcer will be installed.
 */
export declare function install(rootPortalElement: HTMLElement): void;
/**
 * Uninstalls the a11y announcer elements once the last instance that installed them is gone.
 *
 * The regions live in the portal of the instance that installed them first, and that portal is
 * removed when its instance is destroyed. When other instances remain, the regions move to the
 * portal of one of them, so an announcement made later still reaches the document.
 *
 * @param {HTMLElement} [rootPortalElement] The root portal element of the instance being destroyed.
 * Without it, the most recent installation is released. A portal that never installed the
 * announcer - a grid destroyed before its initialization reached `install()` - releases nothing.
 */
export declare function uninstall(rootPortalElement?: HTMLElement): void;
/**
 * Announces a message to assistive technologies by updating the content of the a11y announcer element.
 *
 * @param {string} message The message to announce.
 * @param {AnnouncementPoliteness} [politeness='assertive'] `polite` waits for the screen reader to
 * finish what it is reading, which suits a confirmation of an action the user just took.
 */
export declare function announce(message: string, politeness?: AnnouncementPoliteness): void;
