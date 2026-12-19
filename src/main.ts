// The start page arrives as finished HTML. This script only brings it to life: the moving previews,
// the player, the 3D scenes and the contact form. Every other page works without any script.
import './styles/site.css';
import './site/visits';
import { startContact } from './site/contact';
import { startCurve } from './site/curve';
import { startHeader } from './site/header';
import { startHero } from './site/hero';
import { startPlayer } from './site/player';
import { startScenes } from './site/scenes';
import { startWork } from './site/work';

startCurve();
startHeader();
startWork();
startHero();
startScenes();
startContact();
startPlayer();
