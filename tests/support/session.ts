import type { CatalogPage } from '../../pages/catalog.page';
import type { LoginPage } from '../../pages/login.page';
import { standardUser } from '../../support/shop';

export async function signInAsStandardShopper(loginPage: LoginPage, catalogPage: CatalogPage): Promise<void> {
  await loginPage.open();
  await loginPage.signIn(standardUser.username, standardUser.password);
  await catalogPage.expectSignedInAs(standardUser.username);
}
