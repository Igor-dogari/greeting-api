var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Query } from '@nestjs/common';
import { GreetingsService, LANGUAGES } from './greetings.service.js';
import { GreetingsGateway } from './greetings.gateway.js';
let GreetingsController = class GreetingsController {
    greetings;
    gateway;
    constructor(greetings, gateway) {
        this.greetings = greetings;
        this.gateway = gateway;
    }
    health() {
        return { status: 'ok', service: 'greeting-api', uptime: process.uptime() };
    }
    languages() {
        return LANGUAGES;
    }
    greet(name, lang) {
        const response = this.greetings.greet(name, lang);
        this.gateway.broadcast(this.greetings.stats());
        return response;
    }
    stats() {
        return this.greetings.stats();
    }
};
__decorate([
    Get('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], GreetingsController.prototype, "health", null);
__decorate([
    Get('languages'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], GreetingsController.prototype, "languages", null);
__decorate([
    Get('greetings'),
    __param(0, Query('name')),
    __param(1, Query('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], GreetingsController.prototype, "greet", null);
__decorate([
    Get('greetings/stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], GreetingsController.prototype, "stats", null);
GreetingsController = __decorate([
    Controller(),
    __metadata("design:paramtypes", [GreetingsService,
        GreetingsGateway])
], GreetingsController);
export { GreetingsController };
//# sourceMappingURL=greetings.controller.js.map