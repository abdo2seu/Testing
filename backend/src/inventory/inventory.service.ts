import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory } from '../database/entities/inventory.entity';
import { InventorySummaryQuery, MoveInventoryDto } from './dto/inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
  ) {}

  async getSummary(query: InventorySummaryQuery) {
    const { plantId, warehouseId, itemId } = query;

    const qb = this.inventoryRepository.createQueryBuilder('inv');

    if (plantId) {
      qb.andWhere('inv.plantId = :plantId', { plantId });
    }

    if (warehouseId) {
      qb.andWhere('inv.warehouseId = :warehouseId', { warehouseId });
    }

    if (itemId) {
      qb.andWhere('inv.itemId = :itemId', { itemId });
    }

    const inventory = await qb.getMany();

    return {
      inventory,
      totals: {
        onHand: inventory.reduce((sum, inv) => sum + Number(inv.onHandQty), 0),
        reserved: inventory.reduce((sum, inv) => sum + Number(inv.reservedQty), 0),
        available: inventory.reduce((sum, inv) => sum + Number(inv.availableQty), 0),
      },
    };
  }

  async moveInventory(moveDto: MoveInventoryDto) {
    const { itemId, lot, from, to, qty, uom } = moveDto;

    // Find source inventory
    const sourceInv = await this.inventoryRepository.findOne({
      where: {
        itemId,
        lot: lot || null,
        warehouseId: from.wh,
        binId: from.bin,
      },
    });

    if (!sourceInv) {
      throw new BadRequestException('Source inventory not found');
    }

    // Validate available quantity
    if (Number(sourceInv.availableQty) < qty) {
      throw new BadRequestException('Insufficient available quantity');
    }

    // Decrease source
    sourceInv.onHandQty = Number(sourceInv.onHandQty) - qty;
    sourceInv.availableQty = Number(sourceInv.availableQty) - qty;

    await this.inventoryRepository.save(sourceInv);

    // Increase or create destination
    let destInv = await this.inventoryRepository.findOne({
      where: {
        itemId,
        lot: lot || null,
        warehouseId: to.wh,
        binId: to.bin,
      },
    });

    if (destInv) {
      destInv.onHandQty = Number(destInv.onHandQty) + qty;
      destInv.availableQty = Number(destInv.availableQty) + qty;
      await this.inventoryRepository.save(destInv);
    } else {
      destInv = this.inventoryRepository.create({
        itemId,
        lot,
        plantId: sourceInv.plantId,
        warehouseId: to.wh,
        binId: to.bin,
        onHandQty: qty,
        availableQty: qty,
        reservedQty: 0,
        uom,
      });
      await this.inventoryRepository.save(destInv);
    }

    return {
      message: 'Inventory moved successfully',
      from: { wh: from.wh, bin: from.bin, qty: -qty },
      to: { wh: to.wh, bin: to.bin, qty },
    };
  }
}
